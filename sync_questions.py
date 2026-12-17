"""Build the static question bank from the two question sheets (Python 3.9+)."""
import argparse
import json
import posixpath
import re
import unicodedata
from collections import Counter
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent
BOOK = ROOT / "Tong_hop_cau_hoi_CNMT.xlsx"
OUT = ROOT / "questions_data.js"
SHEETS = ("Câu hỏi đề thi và bài tập", "Câu hỏi bổ sung từ slide")
CHAPTERS = [
    "Chương 1: Con người và quá trình phát triển",
    "Chương 2: Môi trường, sinh thái và tự nhiên",
    "Chương 3: Tương tác giữa con người và tài nguyên",
    "Chương 4: Công cụ và hệ thống quản lý nhà nước về tài nguyên và môi trường",
]
COLUMNS = ("ID", "Chương", "Câu hỏi", "A", "B", "C", "D", "Đáp án gốc",
           "Đáp án", "Giải thích", "Nguồn", "Loại")
# Near-identical exam variants kept in Excel for reference but not published.
EXCLUDED_IDS = {
    # Exact or near-exact duplicates already represented by another ID.
    "Q439", "Q489", "Q507", "Q422", "Q585", "Q611", "Q331", "Q380",
    "Q589", "Q497", "Q379", "Q406", "Q431", "Q494",
    "Q620", "Q327", "Q520", "Q627", "Q486", "Q529", "Q521", "Q514",
    "Q534", "Q292", "Q289", "Q426", "Q570",
}
SHEET_COLUMNS = (
    ("ID", "Chương", "Câu hỏi", "A", "B", "C", "D", "Đáp án",
     "Giải thích", "Nguồn", "Loại", ""),
    COLUMNS,
)
NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
RID = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"


def text_value(elem):
    return "".join(t.text or "" for t in elem.iter(NS + "t"))


def read_rows(archive, path, strings):
    root = ET.fromstring(archive.read(path))
    for row in root.find(NS + "sheetData"):
        cells = {}
        for cell in row.findall(NS + "c"):
            col = re.sub(r"\d+", "", cell.get("r"))
            value = cell.findtext(NS + "v", "")
            if cell.get("t") == "s":
                value = strings[int(value)]
            elif cell.get("t") == "inlineStr":
                value = text_value(cell)
            elif cell.get("t") == "e":
                raise ValueError("Ô lỗi " + cell.get("r"))
            cells[col] = unicodedata.normalize("NFC", value.strip())
        values = tuple(cells.get(c, "") for c in "ABCDEFGHIJKL")
        if any(values):
            yield row.get("r"), values


def questions(path):
    seen = set()
    with ZipFile(path) as archive:
        strings = []
        if "xl/sharedStrings.xml" in archive.namelist():
            strings = [text_value(s) for s in ET.fromstring(archive.read("xl/sharedStrings.xml"))]
        links = ET.fromstring(archive.read("xl/_rels/workbook.xml.rels"))
        targets = {r.get("Id"): posixpath.normpath(posixpath.join("xl", r.get("Target"))).lstrip("/")
                   for r in links if r.get("Type", "").endswith("/worksheet")}
        book = ET.fromstring(archive.read("xl/workbook.xml"))
        sheets = {s.get("name"): targets[s.get(RID)] for s in book.iter(NS + "sheet")}
        for index, name in enumerate(SHEETS):
            rows = read_rows(archive, sheets[name], strings)
            columns = SHEET_COLUMNS[index]
            if next(rows, (None, None))[1] != columns:
                raise ValueError(f"{name} không có đủ các tiêu đề A đến L")
            for line, cells in rows:
                values = dict(zip(columns, cells))
                ident, chapter, q = values["ID"], values["Chương"], values["Câu hỏi"]
                options = [values[c] for c in "ABCD"]
                key, explanation, source = values["Đáp án"], values["Giải thích"], values["Nguồn"]
                errors = []
                if not re.fullmatch(r"(?:Q|OCR|BS|BAY)\d+", ident) or ident in seen:
                    errors.append("mã câu trùng hoặc không hợp lệ")
                if values["Loại"] not in {"Đề thi/bài tập", "Slide bài giảng", "Bổ sung từ đề", "Câu hỏi bẫy"}:
                    errors.append("loại câu hỏi không hợp lệ")
                if chapter not in CHAPTERS:
                    errors.append("sai tên chương")
                if not all([q, explanation, source, *options]) or len({o.casefold() for o in options}) != 4:
                    errors.append("thiếu nội dung hoặc trùng phương án")
                answers = [a.strip() for a in key.upper().split(",")]
                if len(answers) != len(set(answers)) or not set(answers) <= set("ABCD"):
                    errors.append("đáp án phải gồm chữ A–D cách nhau bằng dấu phẩy")
                if re.search(r"https?://|www\.|@|(?:attempt|cmid)=|[a-z]:[\\/]|Mã đề:|--- page|�",
                             " ".join(cells), re.I):
                    errors.append("cần kiểm tra đường dẫn, thông tin riêng tư hoặc lỗi nhận dạng")
                if errors:
                    raise ValueError(f"{name}, dòng {line} ({ident}) — " + ", ".join(errors))
                seen.add(ident)
                # Publish only source titles. Keep original paths and raw keys in Excel.
                labels = [s.strip().split("/")[-1].replace(" (OCR)", "").removesuffix(".pdf").removesuffix(" (Khôi)")
                          for s in source.split(";")]
                yield dict(id=ident, chapter=chapter, kind=values["Loại"], q=q, options=options,
                           answer=", ".join(sorted(answers)), explanation=explanation,
                           source=" · ".join(dict.fromkeys(labels)))


def sync(check=False):
    data = sorted((q for q in questions(BOOK) if q["id"] not in EXCLUDED_IDS),
                  key=lambda r: (r["chapter"], r["id"]))
    counts = Counter(r["chapter"] for r in data)
    if set(counts) != set(CHAPTERS):
        raise ValueError("Cần có câu hỏi cho cả bốn chương.")
    lines = [json.dumps(q, ensure_ascii=False, separators=(",", ":")) for q in data]
    js = 'window.QUESTION_BANK = {"questions":[\n' + ",\n".join(lines) + "\n]};\n"
    current = OUT.read_text(encoding="utf-8") if OUT.exists() else ""
    if current.replace("\r\n", "\n") != js:
        if check:
            raise SystemExit("Dữ liệu web chưa khớp Excel. Chạy python sync_questions.py")
        tmp = OUT.with_suffix(".js.tmp")
        tmp.write_bytes(js.encode("utf-8"))
        tmp.replace(OUT)
    return len(data), [counts[c] for c in CHAPTERS]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="So sánh với Excel, không ghi tệp")
    total, counts = sync(parser.parse_args().check)
    print(f"{total} questions / {counts}")
