import { NodeViewWrapper } from "@tiptap/react";
import { useState } from "react";

export default function CodeExecutionComponent({ node, updateAttributes }) {
  const [code, setCode] = useState(node.attrs.code || "");
  const [output, setOutput] = useState(node.attrs.output || "");
  const [language, setLanguage] = useState(node.attrs.language || 71);
  const templates = {
  71: `print("Hello")`,

  63: `console.log("Hello")`,

  54: `#include <iostream>
using namespace std;

int main() {
  cout << "Hello";
}`,

  62: `public class Main {
  public static void main(String[] args) {
    System.out.println("Hello");
  }
}`
};

  const runCode = async () => {
    try {
      setOutput("Running...");

      const response = await fetch("http://localhost:5000/execute", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          source_code: code,
          language_id: language,
        }),
      });

      const data = await response.json();

      setOutput(data.output);
      updateAttributes({ output: data.output });

    } catch (error) {
      setOutput("Error running code");
    }
  };

  return (
    <NodeViewWrapper className="bg-gray-900 p-4 rounded-xl space-y-3 my-4">

      {/* 🔥 Language Selector */}
      <select
        value={language}
        onChange={(e) => {
  const newLang = Number(e.target.value);
  setLanguage(newLang);

  const template = templates[newLang];

  setCode(template);
  updateAttributes({
    language: newLang,
    code: template
  });
}}
        className="bg-black text-green-400 p-2 rounded-lg"
      >
        <option value={71}>Python</option>
        <option value={63}>JavaScript</option>
        <option value={54}>C++</option>
        <option value={62}>Java</option>
      </select>

      <textarea
        value={code}
        onChange={(e) => {
          setCode(e.target.value);
          updateAttributes({ code: e.target.value });
        }}
        placeholder="Write your code..."
        className="w-full h-40 bg-black p-3 rounded-lg text-green-400 font-mono outline-none"
      />

      <button
        onClick={runCode}
        className="bg-green-500 hover:bg-green-600 px-4 py-2 rounded-lg text-black font-semibold"
      >
        Run
      </button>

      <div className="bg-black p-3 rounded-lg text-green-400 font-mono min-h-[40px]">
        {output || "Output appears here..."}
      </div>

    </NodeViewWrapper>
  );
}