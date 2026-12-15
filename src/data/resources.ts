export interface Article {
  /** ISO date of the issue. */
  readonly date: string;
  /** Page in the printed paper, where known. */
  readonly page?: number;
  readonly href: string;
  /** Headline, where known. */
  readonly title?: string;
}

/** New York Times coverage of the proprietors, oldest first. */
export const nytArticles: readonly Article[] = [
  {
    date: "1893-04-10",
    page: 1,
    href: "https://timesmachine.nytimes.com/timesmachine/1893/04/10/109697891.html?pageNumber=1",
  },
  {
    date: "1895-10-15",
    page: 6,
    href: "https://timesmachine.nytimes.com/timesmachine/1895/10/15/103373822.html?pageNumber=6",
  },
  {
    date: "1935-05-06",
    page: 8,
    href: "https://timesmachine.nytimes.com/timesmachine/1935/05/06/95073620.html?pageNumber=8",
  },
  {
    date: "1961-04-13",
    page: 37,
    href: "https://timesmachine.nytimes.com/timesmachine/1961/04/13/101456305.html?pageNumber=37",
  },
  {
    date: "1975-04-06",
    page: 87,
    href: "https://timesmachine.nytimes.com/timesmachine/1975/04/06/83170105.html?pageNumber=87",
  },
  {
    date: "1977-07-07",
    page: 40,
    href: "https://timesmachine.nytimes.com/timesmachine/1977/07/07/75091108.html?pageNumber=40",
  },
  {
    date: "2001-04-15",
    title: "Long on Ceremony, Short on Business",
    href: "https://www.nytimes.com/2001/04/15/nyregion/long-on-ceremony-short-on-business.html",
  },
];

export interface Link {
  readonly href: string;
  readonly title: string;
  readonly description: string;
}

export const teaching: readonly Link[] = [
  {
    href: "https://nj.gov/state/historical/assets/pdf/it-happened-here/ihhnj-er-west-jersey.pdf",
    title: "It Happened Here: West Jersey",
    description: "An elementary school lesson plan from the New Jersey State Archives (PDF).",
  },
];

export const related: readonly Link[] = [
  {
    href: "https://westjersey.org/ca77.htm",
    title: "West Jersey History Project",
    description: "Bob Barnett’s site, with a modernized text of the Concessions and Agreements.",
  },
  {
    href: "https://www.gloucestercityhistoricalsociety.org",
    title: "Gloucester City Historical Society",
    description:
      "History of Gloucester City, where four members of the council are elected each April.",
  },
];
