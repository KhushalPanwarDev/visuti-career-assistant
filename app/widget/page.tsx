import { Assistant } from "../../components/assistant.tsx";

export const metadata = { robots: { index: false } };
export default function Widget() {
  return <Assistant embedded />;
}
