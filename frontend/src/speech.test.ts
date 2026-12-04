import { describe, expect, it } from 'vitest'
import { selectSpeechVoice } from './speech'

const voice = (lang: string): SpeechSynthesisVoice => ({
  default: false,
  lang,
  localService: true,
  name: lang,
  voiceURI: lang,
})

describe('selectSpeechVoice', () => {
  it('prefers an MSA Arabic voice and does not fall back to another language', () => {
    const voices = [voice('en-US'), voice('ar-EG'), voice('ar-SA')]
    expect(selectSpeechVoice('ar', voices)?.lang).toBe('ar-SA')
    expect(selectSpeechVoice('fr', voices)).toBeUndefined()
  })

  it('uses another Arabic device voice when no MSA-region voice is available', () => {
    expect(selectSpeechVoice('ar', [voice('ar-TN')])?.lang).toBe('ar-TN')
  })
})
