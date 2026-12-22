"use client";

import { person, reminderFilterType } from "./types";
import { useEffect, useState } from "react";
import {
  inputGroupStyle,
  inputLabelBoxStyle,
  inputLabelStyle,
  inputStyle,
} from "@/components/styles";
import { formatDate } from "@/utils/formatter";
import People from "./People";
import Loading from "../Loading";

// Range options: number of days starting from tomorrow (inclusive).
const DATE_RANGE_OPTIONS: { value: string; label: string; days: number }[] = [
  { value: "30", label: "Month + 1 (Next 30 days)", days: 30 },
  { value: "60", label: "Month + 2 (Next 60 days)", days: 60 },
  { value: "90", label: "Month + 3 (Next 90 days)", days: 90 },
  { value: "day", label: "Day", days: 1 },
];

function MOTReminder() {
  const [dateRange, setDateRange] = useState<string>("30");
  const [fromDate, setFromDate] = useState<Date>();
  const [toDate, setToDate] = useState<Date>();
  const [people, setPeople] = useState<person[]>([]);
  const [processing, setProcessing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filtering, setFiltering] = useState(false);

  useEffect(() => {
    setRange(30);
    setLoading(false);
  }, []);

  // Existing Day filter (unchanged).
  const setDayRange = () => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    console.log("from date", tomorrow);
    console.log("to date", tomorrow);
    setFromDate(tomorrow);
    setToDate(tomorrow);
  };

  // From tomorrow, covering `days` days inclusive.
  const setRange = (days: number) => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const end = new Date(tomorrow);
    end.setDate(tomorrow.getDate() + days - 1);
    setFromDate(tomorrow);
    setToDate(end);
  };

  const handleDateRangeChange = (value: string) => {
    setDateRange(value);
    if (value === "day") {
      setDayRange();
      return;
    }
    const option = DATE_RANGE_OPTIONS.find((o) => o.value === value);
    setRange(option ? option.days : 30);
  };

  const fetchClients = async (filter: reminderFilterType) => {
    const params = new URLSearchParams({
      fromDate: filter.fromDate,
      toDate: filter.toDate,
    });
    const query = `/api/mot-reminder?${params.toString()}`;
    console.log(query);
    const response = await fetch(query, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const result = await response.json();
    console.log("fetch - response clients", result);

    const people: person[] = [];
    if (!Array.isArray(result)) {
      console.log("fetch - clients error", result);
      setFiltering(false);
      setPeople([]);
      return;
    }
    // eslint-disable-next-line
    result.map((obj: any) => {
      people.push({
        Id: obj["ID"],
        FirstName: obj["FirstName"],
        LastName: obj["LastName"],
        PhoneNo: obj["ContactNo"],
        Address1: obj["Address1"],
        Address2: obj["Address2"],
        PostCode: obj["PostCode"],
        IsChecked: true,
        SmsStatus: obj["SMS_Status"] || "",
        WhatsAppStatus: "",
        serviceDate: obj["ServiceDate"],
        CreationDate: obj["CreationDate"],
        serviceType: obj["ServiceType"],
        carRegistrationNo: obj["RegistrationNo"],
        smsLastSent: obj["SMS_Timestamp"],
      });
    });
    setFiltering(false);
    setPeople(people);
  };

  const filterClients = () => {
    setFiltering(true);
    const filter: reminderFilterType = {
      fromDate: formatDate(fromDate),
      toDate: formatDate(toDate),
    };
    console.log("filter", filter);
    setTimeout(() => {
      fetchClients(filter);
    }, 5000);
  };

  const processingStart = () => {
    setProcessing(true);
  };

  const processingCompleted = () => {
    setProcessing(false);
  };

  return (
    <>
      {loading ? (
        <div className="w-full min-h-[calc(100vh-14rem)] flex flex-1 justify-center items-center">
          <Loading />
        </div>
      ) : (
        <div className="max-w-[768px] lg:max-w-[1024px] min-h-screen mx-auto pt-8 pr-2 pl-2 flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <span className="text-[18px] font-[400] text-gray-500">
              MOT Reminder
            </span>
            <hr className="text-gray-300" />
          </div>
          <div
            className={`grid lg:grid-cols-3 gap-4 ${
              processing === true && "pointer-events-none opacity-25"
            }`}
          >
            <div className={inputGroupStyle}>
              <div className={inputLabelBoxStyle}>
                <label className={inputLabelStyle} htmlFor="dateRange">
                  Date range
                </label>
              </div>
              <select
                className={inputStyle}
                onChange={(e) => handleDateRangeChange(e.target.value)}
                value={dateRange}
              >
                {DATE_RANGE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex">
              <button
                type="button"
                className="w-full bg-red-500 text-white text-[18px] font-[400] py-1 px-4 mb-1 rounded 
            hover:cursor-pointer self-end"
                onClick={filterClients}
              >
                Filter
              </button>
            </div>
          </div>
          <People
            filtering={filtering}
            people={people}
            processing={processing}
            processingStart={processingStart}
            processingCompleted={processingCompleted}
          />
        </div>
      )}
    </>
  );
}

export default MOTReminder;
