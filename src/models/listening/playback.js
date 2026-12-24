const shVoices = ['A · British', 'B · Australian', 'C · American'];

function preferredVoice() {
  try {
    return localStorage.getItem('shVoice8') || '';
  } catch {
    return '';
  }
}

export { preferredVoice, shVoices };
