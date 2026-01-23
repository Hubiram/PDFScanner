
# PDF Summary with Phi3

## Installation & Setup

### 1. Install Ollama
1. Visit [ollama.ai](https://ollama.ai)
2. Download and install Ollama for your operating system
3. Follow the installation wizard

### 2. Run Phi3 Model Locally
1. Open a terminal/command prompt
2. Run:
    ```bash
    ollama run phi3
    ```
3. Wait for the model to download and start (first run takes time)
4. Ollama will run on `http://localhost:11434` by default

### 3. Start Development Server
1. In a new terminal, navigate to the project directory:
    ```bash
    cd "/pdf-summary-phi3"
    ```
2. Install dependencies:
    ```bash
    npm install
    ```
3. Run the development server:
    ```bash
    npm run dev
    ```
4. Open your browser and visit `http://localhost:3000`

### Requirements
- Node.js 16+
- Ollama installed and running
- Phi3 model loaded in Ollama
