"use client";

import { Fallo, type PropsDeFalha } from "@/components/layout/erro/Fallo";

export default function Error(props: PropsDeFalha) {
  return <Fallo {...props} sozinha />;
}
