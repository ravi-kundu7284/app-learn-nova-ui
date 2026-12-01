export type Course = { id: number; title: string; category: string; level: string; lessons: number; duration: string; progress?: number; color: string; icon: string; description: string };
export const courses: Course[] = [
  { id: 1, title: "Programming Fundamentals", category: "Computer Science", level: "Beginner", lessons: 24, duration: "6h 20m", progress: 68, color: "blue", icon: "⌘", description: "Build a strong foundation in programming logic, variables, conditions and functions." },
  { id: 2, title: "Mathematics for Everyone", category: "Mathematics", level: "Beginner", lessons: 18, duration: "4h 10m", progress: 32, color: "violet", icon: "∑", description: "Make algebra, equations and mathematical thinking approachable." },
  { id: 3, title: "Introduction to Physics", category: "Science", level: "Beginner", lessons: 21, duration: "5h 45m", progress: 0, color: "orange", icon: "⚛", description: "Explore motion, forces and energy through intuitive examples." },
  { id: 4, title: "Data Structures & Algorithms", category: "Computer Science", level: "Intermediate", lessons: 32, duration: "9h 15m", progress: 0, color: "mint", icon: "⌘", description: "Learn problem-solving patterns and build confidence with DSA." },
  { id: 5, title: "Foundations of Business", category: "Business", level: "Beginner", lessons: 16, duration: "3h 50m", progress: 0, color: "pink", icon: "↗", description: "Understand customers, markets, value and business models." },
  { id: 6, title: "Visual Design Basics", category: "Creative", level: "Beginner", lessons: 14, duration: "3h 20m", progress: 0, color: "yellow", icon: "✳", description: "Learn composition, typography, color and visual hierarchy." }
];
export const categories = ["All", "Computer Science", "Mathematics", "Science", "Business", "Creative"];
export const weekly = [{day:"M",value:45},{day:"T",value:72},{day:"W",value:55},{day:"T",value:88},{day:"F",value:62},{day:"S",value:35},{day:"S",value:18}];
