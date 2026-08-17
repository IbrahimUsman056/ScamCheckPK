import SearchBar from '../components/SearchBar';

export default function HomePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center">
      <h1 className="text-4xl font-extrabold text-brand mb-3">Check Before You Pay</h1>
      <p className="text-slate-600 mb-8">
        Search a phone number, bank account, website, or other identifier before you send money.
      </p>

      <SearchBar />

      <p className="mt-10 text-xs text-slate-400">
        Reports are community submitted and may contain inaccurate information.
      </p>
    </div>
  );
}