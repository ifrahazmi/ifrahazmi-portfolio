/**
 * Single source of truth for the FAQ. The visible section and the FAQPage
 * JSON-LD both read this list, so the question and answer text match
 * word-for-word. Keep answers factual and grounded in the portfolio content.
 */
export type FaqItem = {
  question: string;
  answer: string;
};

export const faqs: FaqItem[] = [
  {
    question: "Who is Ifrahuddin Azmi?",
    answer:
      "Ifrahuddin Azmi is an Automation Test Engineer based in Bengaluru, India, with 6+ years of experience building Python and Robot Framework automation for embedded instruments, industrial OT networks, wireless medical devices and web applications.",
  },
  {
    question: "What is NexMessage?",
    answer:
      "NexMessage is a self-hosted email, workspace and AI platform — a sovereign alternative to Google Workspace and Microsoft 365. Project site: https://nexmail.ifrahazmi.co.uk.",
  },
  {
    question: "Which products has Ifrahuddin Azmi built?",
    answer:
      "Self-built products include HikmahSphere, NexMessage, NexBridge, NexModel, Zell-Fresh, AI Expense Manager and Sentinel — AI SRE Agent.",
  },
  {
    question: "What technologies does Ifrahuddin Azmi work with?",
    answer:
      "Core tools include Python, Robot Framework, PyTest, Selenium, Squish BDD, SCPI, BLE, Wi-Fi, MQTT, Wireshark, Scapy, Docker, Jenkins, PostgreSQL, TypeScript, Next.js, Gemini API and Azure AI Foundry.",
  },
];
