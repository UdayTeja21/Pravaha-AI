import os
from dotenv import load_dotenv
from sarvamai import SarvamAI

load_dotenv()

api_key = os.getenv("SARVAM_API_KEY")
if not api_key:
    raise RuntimeError("SARVAM_API_KEY is not set in the environment or .env file.")

client = SarvamAI(api_subscription_key=api_key)

response = client.chat.completions(
    model="sarvam-105b",
    messages=[
        {"role": "system", "content": "You are PRAVAHA AI, a helpful Telugu-first personal action assistant."},
        {"role": "user", "content": "నమస్కారం! నేను ఒక స్కూల్ సర్క్యులర్ మరియు తెలుగు వాయిస్ నోట్ నుండి యాక్షన్ ప్లాన్ తయారు చేయాలి. ఒక్క వాక్యంలో సమాధానం ఇవ్వండి."},
    ],
    temperature=0.3,
    max_tokens=2048,
)

content = response.choices[0].message.content
print(content.strip() if content else response.choices[0].message.reasoning_content)
