from decimal import Decimal
from io import BytesIO

from fastapi import Response
from openpyxl import Workbook
from openpyxl.cell import WriteOnlyCell


def export_xlsx(report, filename: str) -> Response:
    workbook = Workbook(write_only=True)
    workbook.properties.title = report.title
    worksheet = workbook.create_sheet("Отчёт")

    def cell(value, kind=None):
        if kind == "decimal" and isinstance(value, str):
            number = Decimal(value)
            # Excel stores up to 15 significant digits. Preserve larger values exactly as text.
            if len(number.normalize().as_tuple().digits) <= 15:
                value = number
        result = WriteOnlyCell(worksheet, value=value)
        if isinstance(value, str):
            result.data_type = "s"
        return result

    worksheet.append([cell(column["label"]) for column in report.columns])
    for row in report.rows:
        worksheet.append([cell(row[column["id"]], column["type"]) for column in report.columns])
    buffer = BytesIO()
    workbook.save(buffer)
    return Response(
        buffer.getvalue(),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f'attachment; filename="{filename}"', "Cache-Control": "private, no-store"},
    )
