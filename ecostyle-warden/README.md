
# EcoStyle Warden 🌿

An AI-powered wardrobe assistant designed to reduce fashion overconsumption and clothing waste.

## 🚀 How to fix VS Code Errors

The errors you see are likely because the project needs to "install" its tools. Follow these steps:

1. **Install Node.js**: Make sure you have [Node.js](https://nodejs.org/) installed.
2. **Open Terminal**: In VS Code, go to `Terminal` -> `New Terminal`.
3. **Install Dependencies**: Run this command to download all libraries (React, Gemini SDK, etc):
   ```bash
   npm install
   ```
4. **Environment Setup**: Create a file named `.env` in your project folder and add your Gemini API Key:
   ```
   VITE_API_KEY=your_key_here
   ```
5. **Start Dev Server**: Run the following and click the link that appears:
   ```bash
   npm run dev
   ```

## 🧠 Application Logic
- **Wardrobe Health**: The dashboard identifies items not worn for 6 months and asks "Yo bro, why aren't you wearing this?"
- **Decision Engine**: Swipe Reject (Donate), Accept (Restyle), or Down (Reserve for Special Occasions).
- **Reserved Items**: Marking an item as "Reserved" stops it from appearing in neglect alerts forever.
- **Upcycling**: If you choose "Restyle", Gemini provides a step-by-step DIY transformation guide tailored to your specific item.

## 📁 Pushing to GitHub

If you are having trouble connecting to Google Drive, you can still push to GitHub locally:
1. Open terminal in the project folder.
2. Run:
```bash
git init
git add .
git commit -m "Initial commit: EcoStyle Warden"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```
