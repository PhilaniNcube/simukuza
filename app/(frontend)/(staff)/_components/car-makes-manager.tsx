"use client";

import { startTransition, useActionState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { addCarMake, deleteCarMake } from "@/actions/car-makes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function CarMakesManager({
  makes,
}: {
  makes: { id: number; name: string }[];
}) {
  const router = useRouter();
  const [state, formAction, isAdding] = useActionState(addCarMake, null);
  const [isDeleting, startDelete] = useTransition();

  const handleDelete = (id: number) => {
    startDelete(async () => {
      const result = await deleteCarMake(id);
      if (result.status === 200) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <div className="space-y-6">
      <form
        action={(formData: FormData) => {
          startTransition(() => {
            formAction(formData);
          });
        }}
        className="flex max-w-md gap-2"
      >
        <Input
          name="name"
          placeholder="e.g. Toyota, Mercedes-Benz"
          required
          minLength={2}
        />
        <Button type="submit" disabled={isAdding}>
          {isAdding ? "Adding..." : "Add Make"}
        </Button>
      </form>
      {state?.message ? (
        <p
          className={`text-sm ${
            state.status >= 400 ? "text-red-600" : "text-emerald-700"
          }`}
        >
          {state.message}
        </p>
      ) : null}

      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Make Name</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {makes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center text-gray-500">
                  No car makes added yet.
                </TableCell>
              </TableRow>
            ) : (
              makes.map((make) => (
                <TableRow key={make.id}>
                  <TableCell>{make.id}</TableCell>
                  <TableCell className="font-medium">{make.name}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={isDeleting}
                      onClick={() => handleDelete(make.id)}
                    >
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
