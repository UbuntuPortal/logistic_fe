import { Ship, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function CharteringPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Chartering</h1>
          <p className="mt-2 text-gray-600">
            Ship chartering and vessel booking services
          </p>
        </div>

        <Card className="border-0 shadow-lg">
          <CardContent className="flex flex-col items-center justify-center p-12 text-center">
            <div className="mb-8 flex items-center justify-center space-x-4">
              <div className="rounded-full bg-blue-100 p-4">
                <Ship className="h-12 w-12 text-blue-600" />
              </div>
              <div className="rounded-full bg-orange-100 p-4">
                <Clock className="h-12 w-12 text-orange-600" />
              </div>
            </div>

            <h2 className="mb-4 text-4xl font-bold text-gray-900">
              Coming Soon
            </h2>

            <p className="mb-8 max-w-2xl text-lg text-gray-600">
              We&apos;re working hard to bring you comprehensive chartering
              services. This feature will allow you to search, compare, and book
              vessels for your shipping needs.
            </p>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-lg bg-gray-50 p-6">
                <h3 className="mb-2 font-semibold text-gray-900">
                  Vessel Search
                </h3>
                <p className="text-sm text-gray-600">
                  Find the perfect vessel for your cargo requirements
                </p>
              </div>

              <div className="rounded-lg bg-gray-50 p-6">
                <h3 className="mb-2 font-semibold text-gray-900">
                  Rate Comparison
                </h3>
                <p className="text-sm text-gray-600">
                  Compare rates from multiple charter operators
                </p>
              </div>

              <div className="rounded-lg bg-gray-50 p-6">
                <h3 className="mb-2 font-semibold text-gray-900">
                  Booking Management
                </h3>
                <p className="text-sm text-gray-600">
                  Manage your charter bookings and documentation
                </p>
              </div>
            </div>

            <div className="mt-12 rounded-lg border border-blue-200 bg-blue-50 p-6">
              <p className="text-sm text-blue-800">
                <strong>Stay tuned!</strong> We&apos;ll notify you as soon as
                chartering services become available.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
