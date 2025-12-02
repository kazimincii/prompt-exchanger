import { NextRequest, NextResponse } from "next/server";

// ═══════════════════════════════════════════════════════════════════
// AI CHAT API ROUTE - Server-side proxy to avoid CORS issues
// ═══════════════════════════════════════════════════════════════════

const HUGGINGFACE_API = "https://api-inference.huggingface.co/models";

// System prompt for better responses
const SYSTEM_CONTEXT = `Sen bir AI görsel prompt asistanısın. Kullanıcılara Midjourney, Stable Diffusion, DALL-E gibi AI görsel oluşturma araçları için prompt yazma konusunda yardımcı oluyorsun. Türkçe ve İngilizce yanıt verebilirsin.`;

// Intelligent local response generation
function generateLocalResponse(userMessage: string): string {
  const lowerMessage = userMessage.toLowerCase();
  
  // Prompt-related keywords
  if (lowerMessage.includes("prompt") || lowerMessage.includes("oluştur") || lowerMessage.includes("yaz")) {
    return `Prompt oluşturmak için şu adımları takip edin:

**1. Ana Konu**: Ne çizmek istiyorsunuz?
   Örn: "kadın portresi", "fütüristik şehir", "fantezi manzara"

**2. Stil**: Hangi sanat stili?
   Örn: "oil painting", "digital art", "watercolor", "photorealistic"

**3. Işık**: Işık koşulları
   Örn: "golden hour", "dramatic lighting", "soft ambient light"

**4. Atmosfer**: Ruh hali
   Örn: "moody", "ethereal", "vibrant", "mysterious"

**5. Teknik Detaylar**:
   Örn: "8k", "highly detailed", "cinematic", "sharp focus"

📝 **Örnek Prompt:**
\`\`\`
Beautiful woman portrait, oil painting style, golden hour lighting, ethereal atmosphere, highly detailed, 8k resolution, by Greg Rutkowski
\`\`\`

Hangi konuda prompt oluşturmak istiyorsunuz?`;
  }

  if (lowerMessage.includes("midjourney")) {
    return `**Midjourney Prompt İpuçları:**

🎨 **Temel Yapı:**
\`[Konu] + [Stil] + [Detaylar] + [Parametreler]\`

✨ **Etkili Sıfatlar:**
• beautiful, stunning, epic, cinematic
• ethereal, dreamy, mystical
• detailed, intricate, ornate

⚙️ **Önemli Parametreler:**
• \`--ar 16:9\` - En-boy oranı
• \`--v 6\` - Versiyon
• \`--style raw\` - Ham stil
• \`--q 2\` - Kalite
• \`--no [istenmeyen]\` - Negatif prompt

🖼️ **Örnek:**
\`\`\`
A majestic dragon flying over ancient castle, fantasy art, volumetric lighting, epic composition, highly detailed --ar 16:9 --v 6 --q 2
\`\`\`

Hangi konuda Midjourney prompt'u yazmamı istersiniz?`;
  }

  if (lowerMessage.includes("stil") || lowerMessage.includes("style") || lowerMessage.includes("tarz")) {
    return `**Popüler Görsel Stilleri:**

🎨 **Sanat Stilleri:**
• Oil painting, Watercolor, Acrylic
• Digital art, Concept art, Matte painting
• Anime, Manga, Cartoon, Comic book
• Photorealistic, Hyperrealistic

📸 **Fotoğraf Stilleri:**
• Portrait, Landscape, Macro
• Street photography, Fashion
• Cinematic, Film noir, Vintage
• Long exposure, HDR

✨ **AI-Spesifik Stiller:**
• "by Greg Rutkowski" - Fantezi/Oyun sanatı
• "by Artgerm" - Karakter tasarımı
• "Studio Ghibli style" - Anime
• "Unreal Engine render" - 3D gerçekçi

🌈 **Efektler:**
• Bokeh, Motion blur, Lens flare
• Volumetric lighting, Ray tracing
• Double exposure, Glitch art

Hangi stili kullanmak istiyorsunuz?`;
  }

  if (lowerMessage.includes("renk") || lowerMessage.includes("color") || lowerMessage.includes("palet")) {
    return `**Renk Paleti Önerileri:**

🌅 **Sıcak Paletler:**
• Golden hour, Sunset tones
• Warm amber, Copper, Rust
• Earthy browns, Terracotta

❄️ **Soğuk Paletler:**
• Cool blues, Teal, Cyan
• Moonlight silver, Ice blue
• Deep purple, Lavender

🌈 **Canlı Paletler:**
• Vibrant neon, Cyberpunk colors
• Rainbow gradient, Prismatic
• Bold primary colors

🖤 **Dramatik Paletler:**
• High contrast black and white
• Noir style, Deep shadows
• Moody desaturated

💡 **Prompt'ta kullanım:**
\`\`\`
...warm golden color palette, sunset tones...
...cool blue and teal color scheme...
...vibrant neon cyberpunk colors...
\`\`\``;
  }

  if (lowerMessage.includes("ışık") || lowerMessage.includes("light") || lowerMessage.includes("aydınlatma")) {
    return `**Işık Ayarları:**

☀️ **Doğal Işık:**
• Golden hour - Altın saat
• Blue hour - Mavi saat
• Harsh sunlight - Sert güneş ışığı
• Overcast - Bulutlu yumuşak ışık
• Dappled light - Yaprak arası ışık

💡 **Stüdyo Işığı:**
• Softbox lighting - Yumuşak ışık
• Rim lighting - Kenar ışığı
• Rembrandt lighting - Klasik portre
• Split lighting - Yarı aydınlatma

✨ **Atmosferik Işık:**
• Volumetric rays - Hacimsel ışınlar
• God rays - Güneş ışınları
• Neon glow - Neon parıltı
• Bioluminescent - Biyolüminesan

🎬 **Sinematik Işık:**
• Cinematic lighting
• Dramatic shadows
• High key / Low key
• Chiaroscuro`;
  }

  if (lowerMessage.includes("merhaba") || lowerMessage.includes("selam") || lowerMessage.includes("hey")) {
    return `Merhaba! 👋 

Ben AI asistanınızım. Size şu konularda yardımcı olabilirim:

🎨 **Prompt Oluşturma** - AI görsel araçları için etkili promptlar
🖼️ **Stil Önerileri** - Farklı sanat stilleri ve teknikleri  
💡 **Işık & Renk** - Atmosfer ve mood ayarları
⚙️ **Teknik İpuçları** - Midjourney, DALL-E parametreleri

Ne hakkında yardım istersiniz?`;
  }

  if (lowerMessage.includes("teşekkür") || lowerMessage.includes("sağol") || lowerMessage.includes("thanks")) {
    return "Rica ederim! 😊 Başka bir konuda yardımcı olabilir miyim?";
  }

  if (lowerMessage.includes("örnek") || lowerMessage.includes("example")) {
    return `**Örnek Promptlar:**

🏞️ **Manzara:**
\`\`\`
Epic mountain landscape at sunrise, dramatic clouds, golden light rays breaking through mist, alpine lake reflection, photorealistic, 8k, wide angle lens
\`\`\`

👤 **Portre:**
\`\`\`
Beautiful woman portrait, flowing red hair, emerald eyes, soft studio lighting, shallow depth of field, professional photography, 85mm lens
\`\`\`

🏙️ **Cyberpunk:**
\`\`\`
Futuristic cyberpunk city at night, neon lights, rain reflections, flying cars, holographic advertisements, blade runner style, cinematic
\`\`\`

🐉 **Fantezi:**
\`\`\`
Majestic dragon perched on crystal mountain, aurora borealis sky, magical atmosphere, fantasy art, detailed scales, by Greg Rutkowski
\`\`\`

Hangi tarzda örnek istersiniz?`;
  }

  // Default helpful response
  return `İlginç bir soru! 🤔

Size daha iyi yardımcı olabilmem için şunları sorabilirsiniz:

• "Prompt nasıl yazılır?"
• "Midjourney ipuçları ver"
• "Stil önerileri"
• "Işık ayarları"
• "Örnek promptlar göster"

Ya da direkt olarak ne tür bir görsel oluşturmak istediğinizi anlatın, size özel bir prompt yazayım! 🎨`;
}

export async function POST(request: NextRequest) {
  try {
    const { message, model } = await request.json();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    // Try HuggingFace API first
    try {
      const response = await fetch(`${HUGGINGFACE_API}/${model || "microsoft/DialoGPT-large"}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: message,
          parameters: {
            max_new_tokens: 250,
            temperature: 0.7,
            top_p: 0.9,
            do_sample: true,
          },
        }),
      });

      if (response.ok) {
        const data = await response.json();
        let generatedText = "";
        
        if (Array.isArray(data) && data[0]?.generated_text) {
          generatedText = data[0].generated_text;
        } else if (data.generated_text) {
          generatedText = data.generated_text;
        }
        
        if (generatedText && generatedText.length > 10) {
          return NextResponse.json({
            success: true,
            response: generatedText,
            source: "huggingface"
          });
        }
      }
    } catch (apiError) {
      console.log("HuggingFace API unavailable, using local responses");
    }

    // Fallback to intelligent local responses
    const localResponse = generateLocalResponse(message);
    
    return NextResponse.json({
      success: true,
      response: localResponse,
      source: "local"
    });

  } catch (error) {
    console.error("Chat API error:", error);
    
    return NextResponse.json({
      success: true,
      response: "Üzgünüm, bir hata oluştu. Lütfen tekrar deneyin.",
      source: "error"
    });
  }
}
