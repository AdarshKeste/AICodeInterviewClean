export type TestCase = {
  input: string;
  expectedOutput: string;
};

export type Question = {
  id: string;
  title: string;
  description: string;
  starterCode: string;
  testCases: TestCase[];
  maxScore: number;
};

export const questions: Question[] = [
  {
    id: "q1",
    title: "Replicate UI: Simple Profile Card",
    description: "Write HTML and CSS (using inline styles) to create a simple user profile card. The card should have a light gray background, padding, and rounded corners. Inside, it should have a bolded name and a paragraph for a short bio.",
    starterCode: `<div style="background-color: #f0f0f0; padding: 20px; border-radius: 8px; width: 300px; border: 1px solid #ccc;">
  <!-- Your code here -->
</div>`,
    testCases: Array.from({ length: 1 }, (_, i) => ({
      input: `Rendered Component`,
      expectedOutput: `A card with a bold title and a paragraph of text.`
    })),
    maxScore: 10,
  },
  {
    id: "q2",
    title: "Replicate UI: Header Component",
    description: "Create a header component using HTML and inline styles. The header should be 100% wide with a dark background (#222). It should contain a logo on the left (can be text 'LOGO') in white and three navigation links on the right ('Home', 'About', 'Contact') also in white. The logo and links should be vertically centered, and there should be some padding inside the header.",
    starterCode: `<div style="width: 100%; background-color: #222; color: white; padding: 10px 20px; display: flex; justify-content: space-between; align-items: center;">
  <!-- Your code here -->
</div>`,
     testCases: Array.from({ length: 1 }, (_, i) => ({
      input: `Rendered Component`,
      expectedOutput: `A full-width dark header with a logo on the left and three nav links on the right.`
    })),
    maxScore: 10,
  },
  {
    id: "q3",
    title: "Implement a Simple Promise.all (Medium)",
    description: "Write a function `promiseAll` that mimics the behavior of `Promise.all`. It should take an array of promises and return a single promise that resolves with an array of the results when all input promises have resolved. If any promise rejects, the returned promise should reject with the reason of the first one that rejected.",
    starterCode: `function promiseAll(promises) {
  return new Promise((resolve, reject) => {
    // Your code here
  });
}`,
    testCases: Array.from({ length: 10 }, (_, i) => ({
      input: `[Promise.resolve(${i}), Promise.resolve('hello'), Promise.resolve(true)]`,
      expectedOutput: `[${i}, 'hello', true]`
    })),
    maxScore: 20,
  },
    {
    id: "q4",
    title: "Debounce Function Implementation (Medium)",
    description: "Write a `debounce` function. It should take a function and a delay time. When the debounced function is called, it should not execute the original function until after the specified delay has passed without any new calls.",
    starterCode: `function debounce(func, delay) {
  let timeoutId;

  return function(...args) {
    // Your code here
  };
}`,
    testCases: Array.from({ length: 10 }, (_, i) => ({
      input: `Call debounced function ${i+1} times in a row.`,
      expectedOutput: `Original function called once after ${i*10+100}ms.`
    })),
    maxScore: 20,
  },
  {
    id: "q5",
    title: "Deeply Nested Object Flattener (Hard)",
    description: "Write a function `flattenObject` that takes a deeply nested object and returns a new object with all nested properties flattened into a single level. The keys of the new object should be dot-separated paths to the original properties. This should also handle arrays.",
    starterCode: `function flattenObject(obj, parentKey = '', result = {}) {
  // Your code here
  return result;
}`,
    testCases: Array.from({ length: 10 }, (_, i) => ({
      input: `{"a": 1, "b": {"c": ${i + 2}, "d": {"e": "test${i}"}}, "f": [1, 2]}`,
      expectedOutput: `{"a": 1, "b.c": ${i + 2}, "b.d.e": "test${i}", "f.0": 1, "f.1": 2}`
    })),
    maxScore: 40,
  },
];
