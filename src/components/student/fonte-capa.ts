import localFont from "next/font/local";

// New Era Casual, a fonte das capas da Oxígeno (título da disciplina e selo da situación problema).
// preload: false para só ser baixada onde o texto aparece.
export const fonteCapa = localFont({ src: "../../fonts/new-era-casual-bold.ttf", display: "swap", preload: false });
