# wardrobe-ai - Outfit Recommender (Demo)
Outfit-recommendation demo app using real-time weather, wardrobe items, location, and occasion to suggest minimalistic harmonious three-color looks.


wardrobe-ai generates three style-appropriate looks using real-time weather, user wardrobe items, and occasion, each limited to a harmonious three-color palette.

> ** This application is a proof-of-concept and not a fully completed product. **

---
## How it works

- Fetches current weather conditions in real time  
- Uses saved wardrobe items for personalized recommendations  
- Considers user location and chosen occasion (e.g., casual, smart casual, formal)  
- Generates three outfit recommendations per request  
- Each outfit uses a minimal palette ( <= 3 colors) 
- Color combinations are intentionally harmonious (set in the code)
- LLM integration is present, but it only activates when VITE_OPENAI_API_KEY is set; otherwise the app falls back to local heuristics.
- Suparbase is integrated - tables and relations are explained in `supabase/migration`.

---
## Screenshots  
---
## Running the Project  
npm install
npm start


