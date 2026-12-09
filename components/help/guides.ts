export interface Guide {
  id: string;
  topic: string;
  question: string;
  answer: string;
}

export const GUIDES: Guide[] = [
  {
    id: "rounds",
    topic: "Focus",
    question: "What happens when a focus round ends?",
    answer:
      "It is saved under Focus › Sessions with the task and area you set, and it counts towards “Three focus rounds” on Today. Then a short break is ready to start; after every fourth round it is a long one. You choose all the lengths on the timer page.",
  },
  {
    id: "leave",
    topic: "Focus",
    question: "Does the timer stop when I open another page?",
    answer: "No. It sits in the sidebar and keeps counting on every page of Dashy, and so do the soundscapes. Reloading or closing the tab does stop it, and that round is not saved.",
  },
  {
    id: "milestones",
    topic: "Goals",
    question: "Should this be a goal or a milestone?",
    answer:
      "If you can finish it today or this week, make it a goal. If it takes months, make it a milestone: it gets a due date and shows how much you need to do each week or month to make it.",
  },
  {
    id: "missed",
    topic: "Habits",
    question: "I kept a habit but forgot to tick it",
    answer: "Open Habits › Tracker and tap the dot for that day. On a wider screen you can go back two weeks. Streaks, the year view and Insights follow straight away.",
  },
  {
    id: "streak",
    topic: "Habits",
    question: "When does a streak break?",
    answer: "When a whole day passes without a tick. Today does not count against you until it is over, so a streak of nine still shows nine in the morning.",
  },
  {
    id: "move",
    topic: "Planner",
    question: "How do I reschedule a block?",
    answer:
      "In Planner › Day, drag it up or down, or select it and use the arrow keys; it moves in steps of 15 minutes. To change the day, the length or the name, click the block and choose Edit.",
  },
  {
    id: "percent",
    topic: "Insights",
    question: "What are the arrows on Insights comparing?",
    answer: "The period you picked with the same number of days right before it. With 7 days selected, that is this week against the seven days before.",
  },
  {
    id: "look",
    topic: "Appearance",
    question: "Can I use my own colours?",
    answer: "Yes. In Settings › Appearance, pick one of the five photo presets and then change its primary, secondary or tint colour. Text colours adjust by themselves so they stay readable.",
  },
  {
    id: "storage",
    topic: "Data",
    question: "Who can see what I write?",
    answer:
      "Only someone using this browser. This version of Dashy has no server: everything is kept in the browser’s storage and nothing is sent anywhere. Settings › Data lets you download a copy or go back to the sample data.",
  },
];
