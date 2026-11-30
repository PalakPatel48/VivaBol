import unittest

from app.evaluation import evaluate_answer


class EvaluationTests(unittest.TestCase):

    def test_english_concept_match(self):
        result = evaluate_answer(
            "Machine learning learns from data and finds patterns.",
            ["learns from data", "finds patterns"]
        )
        self.assertEqual(result["score"], 100)

    def test_unmatched_answer(self):
        result = evaluate_answer(
            "I like computers.",
            ["learns from data"]
        )
        self.assertEqual(result["score"], 0)

    def test_empty_answer(self):
        result = evaluate_answer(
            "",
            ["learns from data"]
        )
        self.assertEqual(result["score"], 0)
    def test_accuracy_formula(self):
        result = evaluate_answer(
            "Accuracy = (TP + TN) / (TP + TN + FP + FN)",
            ["accuracy formula"]
        )
        self.assertEqual(result["score"], 100)

    def test_precision_formula(self):
        result = evaluate_answer(
            "Precision = TP / (TP + FP)",
            ["precision formula"]
        )
        self.assertEqual(result["score"], 100)
    def test_gujarati_script(self):
        result = evaluate_answer(
            "મશીન લર્નિંગ ડેટામાંથી શીખે છે",
            ["learns from data"]
        )
        self.assertEqual(result["score"], 100)

    def test_roman_gujarati(self):
        result = evaluate_answer(
            "Machine learning data mathi shikhe chhe",
            ["learns from data"]
        )
        self.assertEqual(result["score"], 100)

    def test_hindi_script(self):
        result = evaluate_answer(
            "मशीन लर्निंग डेटा से सीखता है",
            ["learns from data"]
        )
        self.assertEqual(result["score"], 100)

    def test_roman_hindi(self):
        result = evaluate_answer(
            "Machine learning data se seekhta hai",
            ["learns from data"]
        )
        self.assertEqual(result["score"], 100)


if __name__ == "__main__":
    unittest.main()

