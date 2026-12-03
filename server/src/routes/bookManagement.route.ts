import express from "express";

import * as bookManagementController from "../controllers/bookManagement.controller";
import * as bookValidation from "../validators/book.validation";

import { authMiddleware, requireMember } from "../middleware/auth.middleware";
import { authorizeMiddleware } from "../middleware/authorize.middleware";
import { Roles } from "../constants/roles";
import { validate } from "../middleware/ValidateRequest.middleware";

const router = express.Router();

router.post(
    "/seed",
    authMiddleware,
    authorizeMiddleware(Roles.ADMIN, Roles.LIBRARIAN),
    bookManagementController.seedBooks
);

router.post(
    "/",
    authMiddleware,
    authorizeMiddleware(Roles.ADMIN, Roles.LIBRARIAN),
    validate(bookValidation.createBookSchema),
    bookManagementController.addNewBook
);

router.get(
    "/",
    validate(bookValidation.getAllBooksSchema),
    bookManagementController.getAllBook
);

router.get("/member", authMiddleware, requireMember, validate(bookValidation.getAllBooksSchema), bookManagementController.getAllBook);
router.get("/member/:bookId", authMiddleware, requireMember, validate(bookValidation.getBookSchema), bookManagementController.getBookDetails);
router.get("/:bookId/reader", authMiddleware, requireMember, validate(bookValidation.getBookSchema), bookManagementController.getReader);

router.get(
    "/:bookId",
    validate(bookValidation.getBookSchema),
    bookManagementController.getBookDetails
);

router.patch(
    "/:bookId",
    authMiddleware,
    authorizeMiddleware(Roles.ADMIN, Roles.LIBRARIAN),
    validate(bookValidation.updateBookSchema),
    bookManagementController.updateBook
);

router.delete(
    "/:bookId",
    authMiddleware,
    authorizeMiddleware(Roles.ADMIN, Roles.LIBRARIAN),
    validate(bookValidation.deleteBookSchema),
    bookManagementController.deleteBook
);

export default router;