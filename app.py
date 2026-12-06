import uuid
from flask import Flask, render_template, request, jsonify
import mysql.connector
from mysql.connector import Error

app = Flask(__name__)

DB_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "",
    "database": "fixora_db",
}


def get_db_connection():
    return mysql.connector.connect(**DB_CONFIG)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/test-db")
def test_db():
    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor()
        cursor.execute("SHOW TABLES")
        tables = [row[0] for row in cursor.fetchall()]
        return jsonify({
            "message": "Database connected successfully!",
            "tables": tables,
        })
    except Error as error:
        return jsonify({"error": str(error)}), 500
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


@app.route("/api/departments", methods=["GET"])
def get_departments():
    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT department_id, department_name, contact_email
            FROM departments
            ORDER BY department_name
        """)
        return jsonify(cursor.fetchall())
    except Error as error:
        return jsonify({"error": str(error)}), 500
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


@app.route("/api/categories", methods=["GET"])
def get_categories():
    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT
                c.category_id,
                c.category_name,
                d.department_id,
                d.department_name
            FROM categories AS c
            JOIN departments AS d ON c.department_id = d.department_id
            ORDER BY c.category_name
        """)
        return jsonify(cursor.fetchall())
    except Error as error:
        return jsonify({"error": str(error)}), 500
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


@app.route("/api/buildings", methods=["GET"])
def get_buildings():
    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT building_id, building_code, building_name, floors_count, supervisor_name
            FROM campus_buildings
            ORDER BY building_code
        """)
        return jsonify(cursor.fetchall())
    except Error as error:
        return jsonify({"error": str(error)}), 500
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


@app.route("/api/notifications", methods=["GET"])
def get_notifications():
    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT notification_id, user_id, title, message, is_read, created_at
            FROM notifications
            ORDER BY created_at DESC
            LIMIT 20
        """)
        rows = cursor.fetchall()
        for row in rows:
            if row.get("created_at"):
                row["created_at"] = row["created_at"].isoformat(sep=" ", timespec="seconds")
            row["is_read"] = bool(row["is_read"])
        return jsonify(rows)
    except Error as error:
        return jsonify({"error": str(error)}), 500
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


@app.route("/api/complaints", methods=["GET"])
def get_complaints():
    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT
                c.complaint_id,
                c.report_code,
                c.title,
                c.location,
                c.description,
                c.priority,
                c.status,
                c.is_anonymous,
                c.reporter_id,
                c.created_at,
                cat.category_name,
                d.department_name,
                b.building_name
            FROM complaints AS c
            JOIN categories AS cat ON c.category_id = cat.category_id
            JOIN departments AS d ON c.department_id = d.department_id
            LEFT JOIN campus_buildings AS b ON c.building_id = b.building_id
            ORDER BY c.created_at DESC
        """)
        complaints = cursor.fetchall()
        for complaint in complaints:
            if complaint.get("created_at"):
                complaint["created_at"] = complaint["created_at"].isoformat(sep=" ", timespec="seconds")
            complaint["is_anonymous"] = bool(complaint["is_anonymous"])
        return jsonify(complaints)
    except Error as error:
        return jsonify({"error": str(error)}), 500
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


@app.route("/api/complaints", methods=["POST"])
def create_complaint():
    data = request.get_json(silent=True) or {}
    title = str(data.get("title", "")).strip()
    location = str(data.get("location", "")).strip()
    description = str(data.get("description", "")).strip()
    priority = str(data.get("priority", "Medium")).strip()
    is_anonymous = bool(data.get("is_anonymous", False))
    category_id = data.get("category_id")
    building_id = data.get("building_id") or None
    reporter_id = data.get("reporter_id") or None

    if not title or not location or not description or not category_id:
        return jsonify({"error": "Title, category, location, and description are required."}), 400

    if priority not in ("Low", "Medium", "High", "Critical"):
        return jsonify({"error": "Invalid priority value."}), 400

    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("SELECT department_id FROM categories WHERE category_id = %s", (category_id,))
        category = cursor.fetchone()
        if not category:
            return jsonify({"error": "The selected category does not exist."}), 400

        department_id = category["department_id"]
        report_code = f"FX-{uuid.uuid4().hex[:6].upper()}"

        cursor.execute("""
            INSERT INTO complaints (
                report_code, title, category_id, building_id, location, description,
                priority, status, is_anonymous, reporter_id, department_id
            ) VALUES (%s, %s, %s, %s, %s, %s, %s, 'Assigned', %s, %s, %s)
        """, (
            report_code, title, category_id, building_id, location, description,
            priority, is_anonymous, reporter_id, department_id
        ))
        complaint_id = cursor.lastrowid

        cursor.execute("""
            INSERT INTO complaint_history (complaint_id, old_status, new_status)
            VALUES (%s, NULL, 'Assigned')
        """, (complaint_id,))

        cursor.execute("""
            INSERT INTO notifications (user_id, title, message, is_read)
            VALUES (%s, %s, %s, FALSE)
        """, (reporter_id, "Report submitted", f"{report_code} was assigned to department #{department_id}."))

        connection.commit()
        return jsonify({
            "message": "Complaint submitted successfully.",
            "complaint_id": complaint_id,
            "report_code": report_code,
            "status": "Assigned",
            "department_id": department_id,
        }), 201
    except Error as error:
        if connection:
            connection.rollback()
        return jsonify({"error": str(error)}), 500
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


@app.route("/api/complaints/<int:complaint_id>", methods=["PATCH"])
def update_complaint(complaint_id):
    data = request.get_json(silent=True) or {}
    new_status = str(data.get("status", "")).strip()
    allowed_statuses = ("Pending", "Assigned", "In Progress", "Resolved", "Closed")

    if new_status not in allowed_statuses:
        return jsonify({"error": "Invalid complaint status."}), 400

    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("SELECT status, report_code FROM complaints WHERE complaint_id = %s", (complaint_id,))
        result = cursor.fetchone()
        if not result:
            return jsonify({"error": "Complaint not found."}), 404

        old_status, report_code = result[0], result[1]

        cursor.execute(
            "UPDATE complaints SET status = %s WHERE complaint_id = %s",
            (new_status, complaint_id)
        )
        cursor.execute("""
            INSERT INTO complaint_history (complaint_id, old_status, new_status)
            VALUES (%s, %s, %s)
        """, (complaint_id, old_status, new_status))

        cursor.execute("""
            INSERT INTO notifications (user_id, title, message, is_read)
            VALUES (NULL, %s, %s, FALSE)
        """, ("Status updated", f"{report_code} changed from {old_status} to {new_status}."))

        connection.commit()
        return jsonify({
            "message": "Complaint status updated.",
            "complaint_id": complaint_id,
            "old_status": old_status,
            "new_status": new_status,
        })
    except Error as error:
        if connection:
            connection.rollback()
        return jsonify({"error": str(error)}), 500
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


@app.route("/api/complaints/<int:complaint_id>/feedback", methods=["POST"])
def add_complaint_feedback(complaint_id):
    data = request.get_json(silent=True) or {}
    rating = data.get("rating")
    comment = str(data.get("comment", "")).strip()
    user_id = data.get("user_id") or None

    if not isinstance(rating, int) or rating < 1 or rating > 5:
        return jsonify({"error": "Rating must be an integer between 1 and 5."}), 400

    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor()
        cursor.execute("SELECT complaint_id FROM complaints WHERE complaint_id = %s", (complaint_id,))
        if not cursor.fetchone():
            return jsonify({"error": "Complaint not found."}), 404

        cursor.execute("""
            INSERT INTO complaint_feedback (complaint_id, user_id, rating, comment)
            VALUES (%s, %s, %s, %s)
        """, (complaint_id, user_id, rating, comment or None))
        connection.commit()
        return jsonify({"message": "Feedback saved.", "feedback_id": cursor.lastrowid}), 201
    except Error as error:
        if connection:
            connection.rollback()
        return jsonify({"error": str(error)}), 500
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


if __name__ == "__main__":
    app.run(debug=True)