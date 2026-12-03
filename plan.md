# Plan

Next steps for the demo (Annex B due 4 Dec 2026, 22:00) and the pilot after it. Decisions and sources: [CONTEXT.md](CONTEXT.md) and [the research report](reports/Tunisian%20voice%20care%20app%20research.md).

## Demo

1. **Voice "Ask", voice in and voice out.**
   - The app asks first ("Did you take your medicine?").
   - Speech to text with LinTO via Vosk, or `whisper-small-tunisian-derja-ct2` on CPU.
   - Match the words to 6 intents plus "unknown".
   - Read back anything that changes the record, and wait for yes or no.
   - Reply with a pre-recorded female Darija clip and an icon. No language model writes replies; "I feel low" and symptoms always escalate.
2. **3D body.**
   - Replace the generated body with a CC0 MakeHuman/MPFB2 older-woman glTF.
   - Keep zone tap and raycast. No ML model.
   - Drop the vertex "Points" view, or label it as the mesh.
3. **Meal.**
   - Keep the simulated result.
   - Show the flow: dish from a list of about 12 Tunisian dishes, portion confirm, one salt question, nutrients from the Tunisian food composition table, "not for insulin dosing".
4. **Gaps from the original idea.**
   - Symptom logging.
   - High-glucose alert.
   - Lifestyle card in the live portal.
   - Blood pressure trend.
5. **Pitch.**
   - Lead with the pen cap site capture.
   - State what is simulated.

## Pilot

1. **Hosting and approval.**
   - Host in Tunisia.
   - Get INPDP authorisation before any data leaves the country.
2. **Voice model.**
   - Fine-tune speech to text on consented audio from older patients.
   - Test intent accuracy, correct rejection of off-topic speech and read-back rate.
   - Count missed low-sugar cues as the critical error.
3. **Doctor summary.**
   - Keep the rules-based summary first.
   - Add a "Patient's own words" panel of verbatim quotes the patient previewed.
4. **Meal.** Qwen2.5-VL-7B (Apache-2.0) names the dish from the list only.
5. **Injection sites.**
   - Split each zone into 4 quadrants.
   - Doctors can mark lipohypertrophy.
6. **Care team.**
   - A clinic or the patient invites a doctor; the patient accepts.
   - Caregiver role granted by the patient.
   - Doctors checked by hand against their CNOM number.
7. **Clinic sale.**
   - Admin console and roles.
   - Audit log of reads and edits.
   - FHIR export.
   - Surgery mode: pre-op checklist, clinician-typed holds, time-limited surgeon and anaesthetist access, handback.
