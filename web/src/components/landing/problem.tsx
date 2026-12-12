import { CreditCard, IdCard, Mail, Phone } from "lucide-react";
import { problem } from "@/lib/content";

const TYPES = [
  { label: "IDs", icon: IdCard },
  { label: "Phone numbers", icon: Phone },
  { label: "Emails", icon: Mail },
  { label: "Card numbers", icon: CreditCard },
];

export function Problem() {
  return (
    <section className="bg-surface py-24">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 px-4 text-center sm:px-6">
        <h2 className="text-[2rem] font-bold leading-[1.2] tracking-[-0.02em] text-balance">{problem.title}</h2>
        <p className="text-lg leading-[1.6] text-muted-foreground">{problem.body}</p>
        <ul className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-4">
          {TYPES.map(({ label, icon: Icon }) => (
            <li key={label} className="flex items-center gap-2 font-semibold">
              <Icon className="size-5 text-brand" aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
