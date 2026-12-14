import React, { useRef, useEffect } from 'react';

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (code: string) => void;
  length?: number;
  disabled?: boolean;
}

export const OtpInput: React.FC<OtpInputProps> = ({
  value,
  onChange,
  onComplete,
  length = 6,
  disabled = false,
}) => {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Preserve positional slots when editing middle digits; strip spaces when emitting complete code
  const digits = Array.from({ length }, (_, i) => {
    const ch = value[i];
    return ch && /\d/.test(ch) ? ch : '';
  });

  useEffect(() => {
    // Focus first input on mount if empty
    if (!value && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  useEffect(() => {
    const handleAutofillEvent = (event: any) => {
      const code = event.detail;
      if (typeof code === 'string' && code.length === length && /^\d+$/.test(code)) {
        onChange(code);
        onCompleteRef.current?.(code);
      }
    };
    window.addEventListener('alumniconnect:autofill-otp', handleAutofillEvent);
    return () => window.removeEventListener('alumniconnect:autofill-otp', handleAutofillEvent);
  }, [length, onChange]);

  const emitDigits = (nextDigits: string[]) => {
    const padded = nextDigits.map((d) => (d && /\d/.test(d) ? d : ' ')).join('');
    const compact = padded.replace(/\s+/g, '');
    onChange(compact.length === length ? compact : padded.trimEnd());
    if (compact.length === length && !padded.includes(' ')) {
      onCompleteRef.current?.(compact);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const char = e.target.value.replace(/\D/g, '').slice(-1); // only take latest digit
    const newDigits = [...digits];
    newDigits[index] = char;
    emitDigits(newDigits);

    if (char && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace') {
      if (digits[index]) {
        e.preventDefault();
        const newDigits = [...digits];
        newDigits[index] = '';
        emitDigits(newDigits);
      } else if (index > 0) {
        e.preventDefault();
        const newDigits = [...digits];
        newDigits[index - 1] = '';
        emitDigits(newDigits);
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (!pastedData) return;

    onChange(pastedData);
    const focusIndex = Math.min(pastedData.length, length - 1);
    inputRefs.current[focusIndex]?.focus();

    if (pastedData.length === length) {
      onCompleteRef.current?.(pastedData);
    }
  };

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-3">
      {Array.from({ length }).map((_, index) => (
        <input
          key={index}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          disabled={disabled}
          value={digits[index]}
          onChange={(e) => handleChange(e, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onPaste={handlePaste}
          className="w-11 h-14 sm:w-12 sm:h-14 text-center text-xl font-bold font-mono text-[#C7FF4A] bg-[#141414] border-2 border-[#262626] rounded-xl shadow-xs focus:border-[#C7FF4A] focus:ring-2 focus:ring-[#C7FF4A]/30 focus:outline-none transition-all disabled:bg-[#0C0C0C] disabled:opacity-50"
        />
      ))}
    </div>
  );
};
