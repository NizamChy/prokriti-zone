import type { Metadata } from "next";
import credits from "../../../../public/images/credits.json";

export const metadata: Metadata = { title: "ছবির কৃতজ্ঞতা" };

type Credit = { file: string; sourcePage: string; author: string; license: string; note: string };

// Short licence names; CC BY and CC BY-SA photos legally require this credit.
const shortLicense = (l: string) => l.replace(/\s*\(.*\)$/, "");

export default function CreditsPage() {
  const list = (credits as Credit[]).toSorted((a, b) => a.file.localeCompare(b.file));
  return (
    <div className="container-pz max-w-4xl py-12">
      <h1 className="section-title">ছবির কৃতজ্ঞতা</h1>
      <p className="mt-3 text-muted">
        এই ওয়েবসাইটের ছবিগুলো Pexels, Pixabay ও Wikimedia Commons থেকে নেওয়া, যেগুলো বাণিজ্যিক ব্যবহারের জন্য উন্মুক্ত।
        ফটোগ্রাফারদের ধন্যবাদ।
      </p>
      <div className="mt-8 overflow-x-auto rounded-lg border border-line">
        <table className="w-full text-left text-sm">
          <thead className="bg-sand text-ink">
            <tr>
              <th className="px-4 py-3 font-semibold">ছবি</th>
              <th className="px-4 py-3 font-semibold">ফটোগ্রাফার</th>
              <th className="px-4 py-3 font-semibold">লাইসেন্স</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {list.map((c) => (
              <tr key={c.file}>
                <td className="px-4 py-3 font-en">
                  <a href={c.sourcePage} target="_blank" rel="noreferrer" className="text-forest hover:underline">
                    {c.file.split("/").pop()}
                  </a>
                </td>
                <td className="px-4 py-3 font-en">{c.author}</td>
                <td className="px-4 py-3 font-en text-muted">{shortLicense(c.license)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
