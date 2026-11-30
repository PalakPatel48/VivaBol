

"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  language: string;
  onTranscript: (text: string) => void;
};

type RecognitionResult = {
  isFinal: boolean;
  0: { transcript: string };
};

type RecognitionEvent = {
  resultIndex: number;
  results: ArrayLike<RecognitionResult>;
};

type RecognitionInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type RecognitionWindow = Window & {
  SpeechRecognition?: new () => RecognitionInstance;
  webkitSpeechRecognition?: new () => RecognitionInstance;
};

export default function AudioRecorder({ language, onTranscript }: Props) {
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");
  const [message, setMessage] = useState("");

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<RecognitionInstance | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const urlRef = useRef("");

  function clearAudio() {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = "";
    setAudioUrl("");
    chunksRef.current = [];
  }

  async function startRecording() {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setMessage("Audio recording is not supported in this browser.");
      return;
    }

    try {
      clearAudio();
      setMessage("");

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const speechWindow = window as RecognitionWindow;
      const Recognition =
        speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;

      if (Recognition) {
        const recognition = new Recognition();
        recognition.lang =
          language === "Hindi" ? "hi-IN" :
          language === "Gujarati" ? "gu-IN" : "en-IN";
        recognition.continuous = true;
        recognition.interimResults = false;

        recognition.onresult = (event) => {
          const newText = Array.from(
            { length: event.results.length - event.resultIndex },
            (_, index) => event.results[event.resultIndex + index],
          )
            .filter((result) => result.isFinal)
            .map((result) => result[0].transcript.trim())
            .filter(Boolean)
            .join(" ");

          if (newText) onTranscript(newText);
        };

        recognition.onerror = () => {
          setMessage("Speech recognition stopped. You can still replay your recording.");
        };

        recognitionRef.current = recognition;
        recognition.start();
      } else {
        setMessage("Speech recognition is unavailable. Audio will still be recorded.");
      }

      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size) chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        const url = URL.createObjectURL(blob);
        urlRef.current = url;
        setAudioUrl(url);

        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setRecording(false);
        setMessage("Recording ready. Review your answer and submit for feedback.");
      };

      recorder.start();
      setRecording(true);
      setMessage("Recording and converting your speech to text...");
    } catch {
      recognitionRef.current?.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setRecording(false);
      setMessage("Microphone access failed. Please allow microphone permission.");
    }
  }

  function stopRecording() {
    recognitionRef.current?.stop();
    recognitionRef.current = null;

    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
    }
  }

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();

      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.stop();
      }

      streamRef.current?.getTracks().forEach((track) => track.stop());

      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  return (
    <div className="voice-controls">
      <button
        type="button"
        className={`voice-input-button ${recording ? "is-listening" : ""}`}
        onClick={recording ? stopRecording : startRecording}
        disabled={recording && false}
      >
        {recording ? "Stop recording" : "Record your answer"}
      </button>

      {message && <span className="voice-message" role="status">{message}</span>}

      {audioUrl && (
        <>
          <audio controls src={audioUrl}>
            Your browser does not support audio playback.
          </audio>
          <button
            type="button"
            className="voice-input-button"
            onClick={startRecording}
          >
            Record again
          </button>
        </>
      )}
    </div>
  );
}

