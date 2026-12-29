import './globals.css';

export const metadata = {
  title: 'AskVU - Vikrant University AI',
  description: 'Gemini-style RAG assistant for Vikrant University, Gwalior',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
