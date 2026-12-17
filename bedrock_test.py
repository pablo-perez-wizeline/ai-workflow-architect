
# Save as test.py and run: python test.py

import boto3

client = boto3.client("bedrock-runtime", region_name="us-east-1")

response = client.converse(
    modelId="openai.gpt-oss-120b-1:0",
    messages=[{"role": "user", "content": [{"text": "In one sentence, what is Amazon Bedrock?"}]}],
    inferenceConfig={"maxTokens": 512},
)

content_blocks = response["output"]["message"]["content"]

for block in content_blocks:
    if "text" in block:
        print(block["text"])
    elif "reasoningContent" in block:
        # Optional: print reasoning trace if using a thinking/reasoning model
        print("[Reasoning]:", block["reasoningContent"]["reasoningText"]["text"])

usage = response["usage"]
print(f"\n[{usage['inputTokens']} in, {usage['outputTokens']} out]")