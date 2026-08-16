"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthFrame, useHydrate } from "@/components/shell";
import { Button, Field, Input, Select } from "@/components/ui";
import { useApp } from "@/lib/store";
import { homeFor } from "@/lib/utils";

export default function OnboardingPage() {
  useHydrate();
  const { pendingAuth, classes, actions } = useApp();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [idDoc, setIdDoc] = useState("");
  const [classId, setClassId] = useState(classes[0]?.id ?? "");
  const [isSubstitute, setIsSubstitute] = useState(false);

  if (!pendingAuth || pendingAuth.mode !== "signup") {
    return (
      <AuthFrame>
        <h1 className="font-display text-3xl">Nothing to set up</h1>
        <Button className="mt-6" onClick={() => router.push("/signup")}>
          Start sign up
        </Button>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame>
      <h1 className="font-display text-3xl">Finish your profile</h1>
      <p className="mt-1 text-sm text-mute">
        {pendingAuth.role === "parent"
          ? "Upload a valid ID and choose a username. You can add children next."
          : "Complete the details your school will recognise."}
      </p>
      <form
        className="mt-6 space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const ok = await actions.completeSignup({
            username,
            idDocumentName: idDoc || undefined,
            classId: pendingAuth.role === "teacher" && !isSubstitute ? classId : undefined,
            isSubstitute: pendingAuth.role === "teacher" ? isSubstitute : undefined,
          });
          if (ok) router.push(homeFor(pendingAuth.role));
        }}
      >
        <Field label="Username">
          <Input value={username} onChange={(e) => setUsername(e.target.value)} required />
        </Field>
        {pendingAuth.role === "parent" ? (
          <Field label="Valid identification" hint="National ID, driver’s licence, or international passport.">
            <Input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setIdDoc(e.target.files?.[0]?.name ?? "")}
            />
          </Field>
        ) : null}
        {pendingAuth.role === "teacher" ? (
          <>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={isSubstitute} onChange={(e) => setIsSubstitute(e.target.checked)} />
              I am a substitute teacher
            </label>
            {!isSubstitute ? (
              <Field label="Main class">
                <Select value={classId} onChange={(e) => setClassId(e.target.value)}>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </Field>
            ) : null}
          </>
        ) : null}
        <Button className="w-full" type="submit">
          Enter SchoolShield
        </Button>
      </form>
    </AuthFrame>
  );
}
