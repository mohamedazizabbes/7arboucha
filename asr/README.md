# Speech to text (Tunisian Arabic)

The patient's "Ask" tab records her voice and sends it here. The model is
[linagora/linto-asr-ar-tn-0.1](https://huggingface.co/linagora/linto-asr-ar-tn-0.1):
Kaldi TDNN for Vosk, Apache-2.0, trained on Tunisian speech. It writes Arabic script and keeps
French or English words in Latin script. Reported word error rate is 16% to 38% depending on the
test set, so the patient always confirms what the app heard.

## Set up (once)

```
pip install vosk
curl -L https://huggingface.co/linagora/linto-asr-ar-tn-0.1/resolve/main/vosk-model.zip -o asr/models/vosk-model.zip
```

Unzip it inside `asr/models/` (542 MB zipped). `android-model.zip` (166 MB) is a lighter version.

## Run

```
python asr/server.py
```

It listens on `127.0.0.1:8001`. The Vite dev server forwards `/asr/*` to it. Without it, the Ask
tab says speech is unavailable and the patient can still type or tap a question.
