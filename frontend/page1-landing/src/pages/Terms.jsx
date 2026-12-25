import PlainPage from "../components/PlainPage";

const sections = [
  ["What flipearn does",
    "flipearn is a place to list a social media account and to make an offer on one. We don’t own the accounts listed here, and we aren’t the buyer or the seller.",
    "You can’t pay on flipearn. We don’t hold money or logins, and we don’t move an account from one person to another."],
  ["If you’re selling",
    "List only an account that is yours, on a platform whose rules let you hand it over. Many platforms don’t allow it and can close an account that changes hands. Checking that is up to you.",
    "Give real numbers. Never put a password or a recovery code in a listing."],
  ["If you’re buying",
    "An offer isn’t a purchase, and it doesn’t reserve the account. Somebody looks at each listing before it goes up, but that isn’t a guarantee. Check the account yourself before you agree to anything."],
  ["When an offer is accepted",
    "The buyer and the seller see each other’s email address. What you agree after that is between the two of you, and flipearn isn’t part of it."],
  ["What we can remove",
    "We can turn down or take down a listing, for example when we can’t tell who owns the account or the platform doesn’t allow the sale."],
];

export default function TermsPage() {
  return <PlainPage title="Terms" updated="25 December 2026" sections={sections} />;
}
