import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { checkAndUpdateMonth } from "../slices/mealSlice";

export default function MonthChecker() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(checkAndUpdateMonth());
  }, []);

  return null;
}
