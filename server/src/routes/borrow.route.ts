import express from "express";

import * as borrowController from "../controllers/borrow.controller";
import * as borrowValidation from "../validators/borrow.validation";

import { authMiddleware } from "../middleware/auth.middleware";
import { authorizeMiddleware } from "../middleware/authorize.middleware";
import {validate} from "../middleware/ValidateRequest.middleware";

import { Roles } from "../constants/roles";


const router = express.Router();

//................STATIC ROUTES....................

router.get(
    "/borrowers",
    authMiddleware,
    authorizeMiddleware(Roles.ADMIN, Roles.LIBRARIAN),
    validate(borrowValidation.borrowerSearchSchema),
    borrowController.searchBorrowers
);

router.post(
    "/borrowBook",
    authMiddleware,
    authorizeMiddleware(Roles.ADMIN, Roles.LIBRARIAN),
    validate(borrowValidation.borrowBookSchema),
    borrowController.borrowBook
);

router.post(
    "/return",
    authMiddleware,
    authorizeMiddleware(Roles.ADMIN, Roles.LIBRARIAN),
    validate(borrowValidation.returnBookSchema),
    borrowController.returnBook
);

router.post(
    "/report-lost",
    authMiddleware,
    authorizeMiddleware(Roles.ADMIN, Roles.LIBRARIAN),
    validate(borrowValidation.reportLostBookSchema),
    borrowController.reportLostBook
);


router.get(
    "/my",
    authMiddleware,
    borrowController.getMyBorrowedBooks
);

router.get(
    "/my/history",
    authMiddleware,
    borrowController.getMyBorrowHistory
);

router.get(
    "/overdue",
    authMiddleware,
    authorizeMiddleware(Roles.ADMIN, Roles.LIBRARIAN),
    validate(borrowValidation.getOverdueBooksSchema),
    borrowController.getOverdueBooks
);

//..................DYNAMOC ROUTE........................

router.get(
    "/all",
    authMiddleware,
    authorizeMiddleware(Roles.ADMIN, Roles.LIBRARIAN),
    validate(borrowValidation.getAllBorrowedBooksSchema),
    borrowController.getAllBorrowedBooks
);

router.get(
    "/:borrowId",
    authMiddleware,
    validate(borrowValidation.getBorrowRecordSchema),
    borrowController.getBorrowRecordById
);

export default router;