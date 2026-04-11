export const siteConfig = {
  name: "Liceul Teoretic Ion Cantacuzino",
  description:
    "Website oficial modern pentru prezentarea ofertei educationale, noutatilor si rezultatelor Liceului Teoretic Ion Cantacuzino.",
  url: "https://liceulteoreticioncantacuzino.ro",
  ogImage:
    "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=1600&q=80",
  contact: {
    address: "Str. Dr. Carol Davila, nr. 1, Cartier Gavana III, Pitesti, Arges",
    postalCode: "110286",
    phone: "(+40 248) 282 250",
    rds: "(40 348) 430 078",
    email: "liceulteoreticioncantacuzino@yahoo.com",
  },
  social: {
    facebook: "https://www.facebook.com/Sanitar.Ion.Cantacuzino.Pitesti/",
    moodle: "https://liceulteoreticioncantacuzino.ro/moodlecantacuzino/",
    orientare: "https://osp.evolearn.info/",
    cisco: "https://www.netacad.com/",
  },
} as const;

export const mainNav = [
  { title: "Acasă", href: "/" },
  { title: "Ofertă educațională", href: "/oferta-educationala" },
  { title: "Noutăți", href: "/noutati" },
  { title: "Proiecte", href: "/proiecte" },
  { title: "Profesori", href: "/profesori" },
  { title: "Contact", href: "/contact" },
] as const;
