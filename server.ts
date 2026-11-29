import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'BreatheWise Bhopal Pilot API',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    });
  });

  app.post('/api/breatheplan/ask', async (req, res) => {
    try {
      const { question, language, householdSummary, currentAqi, pm25, pm10 } = req.body ?? {};
      if (!question || typeof question !== 'string' || !question.trim()) {
        res.status(400).json({ error: 'Please provide a question for BreathePlan AI.' });
        return;
      }

      const ai = getAiClient();
      const targetLang = language === 'hi' ? 'Hindi (Devanagari script)' : 'English';
      const prompt = `You are BreathePlan AI, a meteorological and respiratory exposure advisor for families in Arera Colony / TT Nagar, Bhopal (MPPCB Paryavaran Parisar station).
Current readings: AQI ${currentAqi ?? 168} (NAQI), PM2.5 ${pm25 ?? 84} µg/m³, PM10 ${pm10 ?? 142} µg/m³, Wind 6 km/h NW, Bhopal winter inversion regime (optimal aeration window 1:30 PM - 4:00 PM).
Household context: ${householdSummary || 'Sharma Family: Aarav (7y, mild pediatric asthma), Nirmala/Dadi (68y, chronic bronchitis), 2 adults.'}
Answer the user's question concisely in 3-4 practical, medically cautious, scientifically grounded sentences in ${targetLang}. Do not exaggerate or make false promises about curing regional air. Focus on timing, indoor source control, and commute protection.

Question: ${question.trim()}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
      });

      res.json({
        answer: response.text ?? 'Unable to generate an answer at this time.',
        model: 'gemini-4-hydrogen',
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to generate BreathePlan AI response.';
      console.error('BreathePlan AI error:', error);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/report/synthesize', async (req, res) => {
    try {
      const { category, transcript, landmark, notes } = req.body ?? {};
      if (!category) {
        res.status(400).json({ error: 'Pollution category is required for synthesis.' });
        return;
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Synthesize a structured, concise, actionable Bhopal Ward 48 civic air pollution report from these citizen inputs. Keep exact house numbers masked.
Category: ${category}
Corridor Landmark: ${landmark || '10 Number Market Outer Service Road, Sector E-5, Ward 48, Bhopal'}
Voice Transcript: ${transcript || 'No voice transcript provided'}
Resident Notes: ${notes || 'None'}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Clear civic action report title under 90 chars' },
              severityLabel: { type: Type.STRING, description: 'e.g. Moderate-High Resuspension Risk' },
              severityDetail: { type: Type.STRING, description: 'Estimated localized PM impact note' },
              interventionTitle: { type: Type.STRING, description: 'e.g. Water Sprinkling Run or Waste Watch' },
              interventionDetail: { type: Type.STRING, description: 'Specific recommended municipal/RWA action' },
            },
            required: ['title', 'severityLabel', 'severityDetail', 'interventionTitle', 'interventionDetail'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json(parsed);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to synthesize report.';
      console.error('Report synthesis error:', error);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BreatheWise server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
