import SubmitForm from "../components/SubmitForm";
import { APPS, categories } from "@/lib/data";
export const metadata = { title: "Suggest a tool or built-in AI feature" };
export default function Submit() {
  return (<>
    <section className="hero"><h1>Suggest a tool or a new built-in AI feature</h1><p>Every suggestion is reviewed by a human before it goes live. Tool makers welcome, just be honest about what it does.</p></section>
    <SubmitForm apps={APPS} categories={categories()} />
  </>);
}
