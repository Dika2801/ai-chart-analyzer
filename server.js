const express = require('express');
const { GoogleGenAI } = require('@google/genai');
const path = require('path');

const app = express();
const port = 3000;

// Inisialisasi Gemini API (Ganti dengan API Key lo sendiri)
const ai = new GoogleGenAI({ apiKey: "AQ.Ab8RN6IGE6z7C7yrcGGyzoKXcaBS8BXe6dYZhnxDDEiJ1xQqPw" });

app.use(express.json({ limit: '10mb' }));
app.use(express.static(__dirname));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/analisa', async (req, res) => {
    try {
        const { image } = req.body; // Base64 string dari frontend
        
        if (!image) {
            return res.status(400).json({ error: 'Gambar tidak ditemukan' });
        }

        // Setup prompt instruksi ke Gemini
        const prompt = "Analisa screenshot chart trading ini. Berikan rekomendasi dalam bahasa Indonesia: 1. Saran Entry (Buy/Sell/Wait), 2. Stop Loss (SL), 3. Take Profit (TP), 4. Alasan Analisis berdasarkan struktur market, support/resistance, atau indikator yang terlihat.";

        // Panggil Gemini 2.5 Flash (Paling cepat dan hemat token untuk baca gambar)
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [
                prompt,
                {
                    inlineData: {
                        mimeType: 'image/jpeg',
                        data: image
                    }
                }
            ],
        });

        res.json({ hasil: response.text });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Gagal menganalisa chart' });
    }
});

app.listen(port, () => {
    console.log(`Server jalan di http://localhost:${port}`);
});