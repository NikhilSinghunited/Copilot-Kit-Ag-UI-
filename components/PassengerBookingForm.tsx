"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CalendarIcon, Plus, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

import {
  useCopilotAction,
  useCopilotReadable,
} from "@copilotkit/react-core";

/* =======================
   SCHEMA
======================= */

const passengerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  dob: z.date({ required_error: "DOB required" }),
  gender: z.enum(["male", "female"]),
});

const formSchema = z.object({
  contact: z.object({
    email: z.string().email("Invalid email"),
    mobile: z.string().min(10, "Invalid mobile"),
  }),
  passengers: z.array(passengerSchema).min(1),
});

/* =======================
   COMPONENT
======================= */

export default function PassengerBookingForm() {
  /* ---------- FORM ---------- */
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      contact: {
        email: "",
        mobile: "",
      },
      passengers: [
        { name: "", dob: undefined, gender: "male" },
      ],
    },
  });

  /* ---------- FIELD ARRAY ---------- */
  const { fields, append } = useFieldArray({
    control: form.control,
    name: "passengers",
  });

  /* ---------- EXPOSE STATE TO COPILOT ---------- */
  useCopilotReadable(
    {
      description: "Current PDP form state",
      value: form.watch(),
    },
    [form]
  );

  /* ---------- COPILOT ACTION (CORE FIX) ---------- */
  useCopilotAction({
    name: "fillPassengerDetails",
    description: "Fill Passenger Details Page",
    parameters: [
      {
        name: "passengers",
        type: "object[]",
        required: true,
      },
      {
        name: "email",
        type: "string",
        required: false,
      },
      {
        name: "mobile",
        type: "string",
        required: false,
      },
    ],
    handler: async (action) => {
      // 1️⃣ Contact
      if (action.email) {
        form.setValue("contact.email", action.email);
      }
      if (action.mobile) {
        form.setValue("contact.mobile", action.mobile);
      }

      // 2️⃣ Ensure passenger slots exist
      const existing = form.getValues("passengers") || [];
      const required = action.passengers.length;

      for (let i = existing.length; i < required; i++) {
        append({ name: "", dob: undefined, gender: "male" });
      }

      // 3️⃣ Fill passenger fields
      action.passengers.forEach((p, index) => {
        if (p.name) {
          form.setValue(`passengers.${index}.name`, p.name);
        }
        if (p.dob) {
          form.setValue(
            `passengers.${index}.dob`,
            new Date(p.dob)
          );
        }
        if (p.gender) {
          form.setValue(
            `passengers.${index}.gender`,
            p.gender
          );
        }
      });
    },
  });

  /* ---------- SUBMIT ---------- */
  function onSubmit(values: z.infer<typeof formSchema>) {
    console.log("FINAL PDP DATA:", values);
    alert("Passenger details submitted");
  }

  /* =======================
     UI
======================= */

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Passenger Details (PDP)</CardTitle>
      </CardHeader>

      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6"
          >
            {/* CONTACT */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="contact.email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="contact.mobile"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mobile</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* PASSENGERS */}
            {fields.map((item, index) => (
              <Card key={item.id} className="p-4">
                <CardTitle className="mb-4">
                  Passenger {index + 1}
                </CardTitle>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* NAME */}
                  <FormField
                    control={form.control}
                    name={`passengers.${index}.name`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* DOB */}
                  <FormField
                    control={form.control}
                    name={`passengers.${index}.dob`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>DOB</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left",
                                !field.value &&
                                  "text-muted-foreground"
                              )}
                            >
                              {field.value
                                ? format(field.value, "PPP")
                                : "Select DOB"}
                              <CalendarIcon className="ml-auto h-4 w-4" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="p-0">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* GENDER */}
                  <FormField
                    control={form.control}
                    name={`passengers.${index}.gender`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Gender</FormLabel>
                        <RadioGroup
                          value={field.value}
                          onValueChange={field.onChange}
                          className="flex gap-4"
                        >
                          <FormItem className="flex items-center gap-2">
                            <RadioGroupItem value="male" />
                            <FormLabel>Male</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center gap-2">
                            <RadioGroupItem value="female" />
                            <FormLabel>Female</FormLabel>
                          </FormItem>
                        </RadioGroup>
                      </FormItem>
                    )}
                  />
                </div>
              </Card>
            ))}

            {/* ADD PASSENGER */}
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                append({
                  name: "",
                  dob: undefined,
                  gender: "male",
                })
              }
            >
              + Add Passenger
            </Button>

            <Button type="submit" className="w-full">
              Confirm Booking
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
