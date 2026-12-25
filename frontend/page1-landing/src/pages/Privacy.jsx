import PlainPage from "../components/PlainPage";

const sections = [
  ["What we store",
    "Your name, your email address and a scrambled form of your password that we can’t read back. The listings you send in, and the offers you make with their amounts and dates.",
    "To stop people guessing passwords we count login attempts by internet address. The address is stored scrambled, and the count is deleted soon after 15 minutes. Requests for an email link are counted by account for an hour."],
  ["Who can see it",
    "Anyone can see a published listing. It doesn’t show who the seller is.",
    "The seller sees your name and amount when you make an offer. If they accept it, the two of you see each other’s email address. The people who review listings see the seller’s name and email."],
  ["Cookies",
    "One cookie keeps you logged in for up to 8 hours. We don’t use advertising or tracking cookies."],
  ["Other companies involved",
    "The site runs on servers rented from a hosting company, and its data sits with a database company. The hosting company keeps its own logs of visits. If we email you a link, an email company delivers it. The lettering is loaded from Google Fonts, so Google sees your internet address when a page opens."],
  ["Keeping and deleting",
    "We keep your account, listings and offers until they’re deleted. There’s no delete button yet, so this has to be done by us."],
];

export default function PrivacyPage() {
  return <PlainPage title="Privacy" updated="25 December 2026" sections={sections} />;
}
