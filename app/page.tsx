"use client";

import PassengerBookingForm from "@/components/PassengerBookingForm";
import { CopilotPopup } from "@copilotkit/react-ui";
import { prompt } from "@/lib/prompt";

export default function Page() {
  return (
    <div className="p-8">
      <CopilotPopup
        instructions={prompt}
        defaultOpen
        labels={{
          title: "✈️ Passenger Assistant",
          initial: [
            "I can help you add passenger and contact details.",
          ],
        }}
      />

      <PassengerBookingForm />
    </div>
  );
}
