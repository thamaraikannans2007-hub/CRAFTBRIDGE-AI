# Speech-to-text setup

The Artisan Product Studio uses Groq Whisper Large V3 for uploaded or recorded audio. For non-English speech, Django sends the same original audio to Groq's audio translation endpoint. The source transcript is preserved if translation fails. The Groq key stays in Django and is never sent to React.

Browser SpeechRecognition is an explicit fallback after Groq is unavailable. In that mode, recognition happens through the browser API; CraftBridge does not upload the audio to Django. Browser language support varies, may require an online browser service, and is not guaranteed to be offline or permanently free. Browser mode does not translate non-English speech; the artisan can enter English manually or switch back to Groq later.

## Billing guard

Groq's current documentation lists Whisper Large V3 at `$0.111 per audio hour` and says audio requests have a minimum billed length of 10 seconds. The speech-to-text documentation also describes a 25 MB upload ceiling for its Free tier. File-size and request limits do not by themselves confirm that an account is on a no-billing plan. Check Groq's current [Whisper pricing and audio limits](https://console.groq.com/docs/speech-to-text), [model pricing](https://console.groq.com/docs/model/whisper-large-v3), and [rate limits](https://console.groq.com/docs/rate-limits) before enabling the integration.

To keep the backend from sending audio before that check, `GROQ_STT_FREE_TIER_CONFIRMED` defaults to `false`. Leave it false if the account has a payment method, Developer plan, or uncertain billing status. Do not add a card, purchase credits, or upgrade for this feature. Set it to `true` only after confirming that the organization is on the no-billing Free tier. Groq's API does not provide this Django service with an account-plan guarantee, so this setting is an explicit administrator attestation; it cannot verify billing status itself. If Groq is unavailable or the free limit is exhausted, no paid provider is selected and the artisan can explicitly choose Browser Speech.

Voice-to-listing still calls CraftBridge's existing product-listing generation service after the artisan clicks **Generate product listing**. This change preserves that existing workflow; configure that existing service according to its own cost terms if the entire workflow must remain free.

## Django configuration

In `backend/.env`, set:

```dotenv
GROQ_API_KEY="your Groq API key"
GROQ_STT_MODEL=whisper-large-v3
GROQ_STT_FREE_TIER_CONFIRMED=false
```

The API key must be a server-side Groq key. Do not put it in the root `.env`, a `VITE_*` variable, or frontend source. The model is restricted to `whisper-large-v3` because Groq documents that model as supporting both transcription and audio translation; `whisper-large-v3-turbo` does not support translation.

Install backend dependencies and run Django:

```powershell
cd backend
python -m pip install -r requirements.txt
python manage.py check
python manage.py runserver
```

No Groq SDK or local speech model is required. Django uses the official HTTP API with server-side `requests`, which is already in the backend requirements.

## Frontend

The React app calls the authenticated backend endpoint. It requires no Groq key or provider-specific Vite setting. For local development:

```powershell
cd frontend
npm install
npm run dev
```

Microphone access requires a secure browser context (HTTPS or localhost) and user permission. MediaRecorder's actual MIME type is used for the recording filename and upload. Recording stops at 90 seconds; uploaded files are checked for supported extension, MIME, signature, size, and duration where the WAV header makes duration available.

## API

`POST /api/ai/transcribe/` accepts authenticated artisan requests as `multipart/form-data` with an `audio` field. Supported formats are WebM, OGG, MP4/M4A, WAV, MP3, AAC, and FLAC, subject to Django's `MAX_UPLOAD_SIZE` (10 MiB by default) and Groq's current Free-tier file-size limit.

English response:

```json
{
  "success": true,
  "detected_language": "en",
  "original_transcription": "A handwoven cotton basket.",
  "english_transcription": "A handwoven cotton basket.",
  "translated": false,
  "provider": "groq"
}
```

Non-English response:

```json
{
  "success": true,
  "detected_language": "ta",
  "original_transcription": "Tamil source speech",
  "english_transcription": "English translation of the original audio",
  "translated": true,
  "provider": "groq"
}
```

If translation fails after transcription, the endpoint returns a non-2xx status with the original transcript, empty English text, `translated: false`, `translation_error`, and an error code. The UI retains the source and asks the artisan to retry or enter English manually.

Example request:

```sh
curl -X POST http://localhost:8000/api/ai/transcribe/ \
  -H "Authorization: Bearer <artisan-access-token>" \
  -F "audio=@voice-product.webm;type=audio/webm"
```

The endpoint is artisan-authenticated and rate-limited to 10 requests per hour per user. Audio is held only for the request and is not saved in Supabase or PostgreSQL.

## Browser fallback languages

The interface offers English (India), Tamil, Kannada, Hindi, Telugu, and Malayalam. It checks for `SpeechRecognition` or `webkitSpeechRecognition` in a secure context. Browser vendors may implement recognition differently; a listed language is a request to the browser and does not guarantee availability or accuracy.

## Tests and troubleshooting

Run backend tests with the repository's Django test runner and frontend type/build checks:

```powershell
cd backend
python manage.py test --settings=config.test_settings ai_services.test_groq_speech
python manage.py check --settings=config.test_settings
cd ..
cd frontend
npm run build
```

The test settings force SQLite and disable the real Groq call gate, so the test runner will not connect to Supabase or invoke Groq. The automated backend tests mock Groq HTTP responses and verify routing, original-audio translation, validation, authorization, timeouts, rate limits, configuration, and secret non-disclosure. They do not claim actual speech recognition. To verify real speech, enable the billing guard only after checking the Free-tier account, record a short non-sensitive sample in Product Studio, and confirm the transcript and language in the UI. Do not use private customer audio for a provider test.

| Error | Meaning / action |
|---|---|
| `free_tier_confirmation_required` | The Django billing guard is off. Keep it off unless the organization is verified as Free tier with billing disabled. |
| `integration_not_configured` | Add `GROQ_API_KEY` to `backend/.env`; restart Django. |
| `provider_authentication_failed` | Verify the server key in Groq Console; the key is never returned to React. |
| `provider_rate_limited` | Free usage/request limits are exhausted; wait for reset or explicitly select Browser Speech. |
| `provider_timeout` | Groq did not finish in time; retry later or use Browser Speech. |
| `translation_failed` | Source transcript is retained; retry or enter English manually. |
| Browser Speech unavailable | Use localhost/HTTPS and a supported browser. If unsupported, use Groq when its verified Free tier is available. |
