import { useEffect, useRef, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Mic, MicOff, PhoneOff, Video, VideoOff, Pause, Play, Maximize } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getCallSignals, respondCall, sendCallSignal, startCall, type CallSession } from '@/lib/friends.functions';
import type { Profile } from '@/lib/community.functions';
import { supabase } from '@/integrations/supabase/client';

type Props = { userId: string; friend: Profile; initialCall?: CallSession; callType: 'voice' | 'video'; onClose: () => void };

export function CallPanel({ userId, friend, initialCall, callType, onClose }: Props) {
  const start = useServerFn(startCall);
  const respond = useServerFn(respondCall);
  const signal = useServerFn(sendCallSignal);
  const loadSignals = useServerFn(getCallSignals);
  const [call, setCall] = useState<CallSession | undefined>(initialCall);
  const [status, setStatus] = useState(initialCall ? 'Connecting...' : 'Starting Call...');
  const [error, setError] = useState('');
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const peer = useRef<RTCPeerConnection | null>(null);
  const localStream = useRef<MediaStream | null>(null);
  const callRef = useRef<CallSession | undefined>(initialCall);
  const localVideo = useRef<HTMLVideoElement>(null);
  const remoteVideo = useRef<HTMLVideoElement>(null);
  const remoteAudio = useRef<HTMLAudioElement>(null);
  const pendingCandidates = useRef<RTCIceCandidateInit[]>([]);

  useEffect(() => { callRef.current = call; }, [call]);
  useEffect(() => {
    const answer = initialCall?.answer;
    const connection = peer.current;
    if (answer && connection?.signalingState === 'have-local-offer' && !connection.remoteDescription) {
      void connection.setRemoteDescription(answer).then(() => setStatus('Connected')).catch(() => setError('The Call Connection Could Not Be Completed.'));
    }
    if (initialCall?.status === 'ended' || initialCall?.status === 'declined') setStatus(`Call ${initialCall.status}.`);
  }, [initialCall]);

  useEffect(() => {
    let cancelled = false;
    async function addCandidate(candidate: RTCIceCandidateInit) {
      const connection = peer.current;
      if (!connection) return;
      if (!connection.remoteDescription) { pendingCandidates.current.push(candidate); return; }
      await connection.addIceCandidate(candidate).catch(() => undefined);
    }
    async function flushCandidates() {
      const queued = pendingCandidates.current.splice(0);
      for (const candidate of queued) await addCandidate(candidate);
    }
    async function setup() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: callType === 'video' });
        if (cancelled) { stream.getTracks().forEach((track) => track.stop()); return; }
        localStream.current = stream;
        if (localVideo.current) localVideo.current.srcObject = stream;
        const connection = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
        peer.current = connection;
        stream.getTracks().forEach((track) => connection.addTrack(track, stream));
        connection.ontrack = (event) => {
          const remote = event.streams[0];
          if (!remote) return;
          if (remoteVideo.current) remoteVideo.current.srcObject = remote;
          if (remoteAudio.current) remoteAudio.current.srcObject = remote;
          setStatus('Connected');
        };
        connection.onicecandidate = (event) => {
          const current = callRef.current;
          if (event.candidate && current) {
            const recipientId = current.caller_id === userId ? current.callee_id : current.caller_id;
            void signal({ data: { callId: current.id, recipientId, candidate: JSON.stringify(event.candidate.toJSON()) } });
          }
        };
        connection.onconnectionstatechange = () => {
          if (connection.connectionState === 'connected') setStatus('Connected');
          if (['failed', 'disconnected'].includes(connection.connectionState)) setStatus('Reconnecting...');
        };
        if (initialCall) {
          await connection.setRemoteDescription(initialCall.offer);
          await flushCandidates();
          const answer = await connection.createAnswer();
          await connection.setLocalDescription(answer);
          await respond({ data: { id: initialCall.id, action: 'accept', answer: { type: 'answer', sdp: answer.sdp ?? '' } } });
          const accepted = { ...initialCall, status: 'accepted' as const, answer: { type: 'answer' as const, sdp: answer.sdp ?? '' } };
          callRef.current = accepted;
          setCall(accepted);
          setStatus('Connecting...');
        } else {
          const offer = await connection.createOffer();
          await connection.setLocalDescription(offer);
          const created = await start({ data: { calleeId: friend.id, callType, offer: { type: 'offer', sdp: offer.sdp ?? '' } } });
          callRef.current = created;
          setCall(created);
          setStatus('Ringing...');
        }
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : 'Camera Or Microphone Access Is Needed For Calls.');
      }
    }
    void setup();
    return () => {
      cancelled = true;
      peer.current?.close();
      localStream.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => {
    if (!call) return;
    let active = true;
    const applySignals = async () => {
      const rows = await loadSignals({ data: { callId: call.id } }) as { payload: RTCIceCandidateInit }[];
      if (!active) return;
      for (const row of rows) {
        if (!peer.current?.remoteDescription) pendingCandidates.current.push(row.payload);
        else await peer.current.addIceCandidate(row.payload).catch(() => undefined);
      }
      if (peer.current?.remoteDescription) {
        const queued = pendingCandidates.current.splice(0);
        for (const candidate of queued) await peer.current.addIceCandidate(candidate).catch(() => undefined);
      }
    };
    void applySignals();
    const channel = supabase.channel(`call-signals-${call.id}-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'call_signals', filter: `call_id=eq.${call.id}` }, (payload) => {
        const row = payload.new as { sender_id: string; payload: RTCIceCandidateInit };
        if (row.sender_id === userId) return;
        if (!peer.current?.remoteDescription) pendingCandidates.current.push(row.payload);
        else void peer.current.addIceCandidate(row.payload).catch(() => undefined);
      }).subscribe();
    return () => { active = false; void supabase.removeChannel(channel); };
  }, [call?.id]);

  const [held, setHeld] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const connected = status === 'Connected';
  useEffect(() => {
    if (!connected) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [connected]);
  function toggleHold() {
    localStream.current?.getTracks().forEach((track) => { track.enabled = held && !(track.kind === 'audio' ? muted : cameraOff); });
    if (remoteAudio.current) remoteAudio.current.muted = !held;
    if (remoteVideo.current) remoteVideo.current.muted = !held;
    setHeld(!held);
  }

  async function endCall() {
    if (call) await respond({ data: { id: call.id, action: 'end', answer: null } }).catch(() => undefined);
    onClose();
  }
  function toggleMicrophone() {
    localStream.current?.getAudioTracks().forEach((track) => { track.enabled = muted; });
    setMuted(!muted);
  }
  function toggleCamera() {
    localStream.current?.getVideoTracks().forEach((track) => { track.enabled = cameraOff; });
    setCameraOff(!cameraOff);
  }

  return (
    <section className="fixed inset-0 z-[80] flex flex-col overflow-y-auto bg-background p-5" aria-label={`${callType === 'video' ? 'Video' : 'Voice'} Call With ${friend.name}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h3 className="text-xl font-semibold">{friend.name}</h3><p role="status" className="mt-1 text-sm text-muted-foreground">{error || status}</p></div>
        <Button variant="destructive" size="icon" aria-label="End Call" onClick={() => void endCall()}><PhoneOff /></Button>
      </div>
      {callType === 'video' && <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <video ref={remoteVideo} autoPlay playsInline aria-label={`${friend.name} Video`} className="aspect-video w-full rounded-xl bg-muted object-cover" />
        <video ref={localVideo} autoPlay playsInline muted aria-label="Your Video" className="aspect-video w-full rounded-xl bg-muted object-cover" />
      </div>}
      <audio ref={remoteAudio} autoPlay className="hidden" />
      <div className="mt-auto flex flex-wrap justify-center gap-3 pt-6">
        <p className="w-full text-center text-2xl tabular-nums" aria-label="Call Duration">{String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}</p>
        <Button variant="outline" size="icon" aria-label={held ? "Resume Call" : "Hold Call"} title={held ? "Resume" : "Hold"} onClick={toggleHold}>{held ? <Play /> : <Pause />}</Button>
        <Button variant="outline" size="icon" aria-label="Full Screen" title="Full Screen" onClick={() => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())}><Maximize /></Button>
        <Button variant="outline" size="icon" aria-label={muted ? 'Unmute Microphone' : 'Mute Microphone'} onClick={toggleMicrophone}>{muted ? <MicOff /> : <Mic />}</Button>
        {callType === 'video' && <Button variant="outline" size="icon" aria-label={cameraOff ? 'Turn Camera On' : 'Turn Camera Off'} onClick={toggleCamera}>{cameraOff ? <VideoOff /> : <Video />}</Button>}
      </div>
    </section>
  );
}
