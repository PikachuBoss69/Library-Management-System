import {userModel} from "../models/users.model";
import {StudentRegistry} from "../models/studentRegistry.model";
import {OtpModel} from "../models/otp.model";
import {Request, Response } from "express";
import {generateToken, compareOtps, createUser, generatePassword, sendPasswordEmail, changepassword,verifyCredentials, verifyLibrarianOrAdminCredentials, createNewUser} from "../services/auth.service";
import {AppError} from "../utils/AppError";
import { StaffRegistry } from "../models/staffRegistry.model";


export async function registerUser(req: Request, res: Response) : Promise<void> {
    try{

    const {rollNumber} = req.body;
        
    //Checks whether the provided roll number already exists in the database or not
    const isExistingUser = await userModel.findOne({rollNumber});

    if( isExistingUser ) {
         throw new AppError("User already exists", 422);
    }

    //Send Email and Phone OTP to the user for verification.
    // Delivery is disabled, so the codes are returned for the registration screen.
    const otps = await verifyCredentials(rollNumber);

    res.status(200).json({
            message:"Otp send Successfully",
            status: "Success",
            emailOtp: String(otps.emailOtp),
            phoneOtp: String(otps.phoneOtp),
        });

    }catch(error){
        if (error instanceof AppError) {
        throw error;
        }

        throw new AppError(
            "Internal Server Error",
            500
        );
    }


}

export async function loginUser(req: Request, res: Response): Promise<void> {
    try{

        const {userId , password } = req.body;


        
        const user =await userModel.findOne({
            userId : userId
        }).select("+password");


        if(!user){
            throw new AppError("User not found", 404);
        }
      

        const isValidPassword : boolean = await user.comparePassword(password);

        if (!isValidPassword) {
            throw new AppError("Invalid password", 401);
        }


        const token = await generateToken(user);

        res.cookie("token", token, {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
        });

        res.status(200).json({
            status: "Success",
            message:"User LogIn Successfully",
            user: {
                _id: user._id,
                userId: user.userId,
                rollNumber: user.rollNumber,
                employeId: user.employeId,
                role: user.role,
                isFirstLogin: user.isFirstLogin,
            },
        });
        return ;
    }catch(error){
        if (error instanceof AppError) {
        throw error;
        }

        throw new AppError(
            "Internal Server Error",
            500
        );
    }

}

    
export async function logoutUser(req: Request, res: Response): Promise<void> {
    try {
        const token = req.cookies["token"] || req.headers.authorization?.split(" ")[1];

        if (!token) {
            throw new AppError("Token is Missing", 401);
        }

        res.clearCookie("token");

        res.status(200).json({
            message: "User logged out successfully",
            status: "Success",
        });
    } catch (error) {
        if (error instanceof AppError) {
            throw error;
        }
        throw new AppError("Internal Server Error", 500);
    }
}


export async function verifyOtp(req: Request, res: Response): Promise<void> {
    try{
        const {rollNumber, emailOtp, phoneOtp} = req.body;

        // Fetch the generated OTPs from the database for the given roll number
        const otpRecord = await OtpModel.findOne({rollNumber});
    
    if (!otpRecord) {
        throw new AppError("OTP expired or not found", 404);
    }
    
    const generatedEmailOtp = otpRecord.emailOtp;
    const generatedPhoneOtp = otpRecord.phoneOtp;

    if (!generatedEmailOtp || !generatedPhoneOtp) {
        throw new AppError("OTP not found for the provided roll number", 404);
    }

    // Verify the provided OTPs against the generated ones
    const isEmailVerified = compareOtps(emailOtp, generatedEmailOtp);
    const isPhoneVerified = compareOtps(phoneOtp, generatedPhoneOtp);

    if(!isEmailVerified || !isPhoneVerified) {
        throw new AppError("Invalid OTP provided", 400);
    }

    // Otp is deleted after verification to prevent reuse and ensure security
    await OtpModel.deleteOne({ rollNumber });

    //Create a random password for the user, which will be changed later on first login by the user
    let password = await generatePassword();

    //Create a new User in the database with the provided roll number, password, and role
    const user = await createUser( rollNumber, password);

    const userEmail= await StudentRegistry.findOne({rollNumber});
  
    if(!userEmail) {
        throw new AppError("Student Email not found", 404);
    }

    //Temprory password sending via mail
    // await sendPasswordEmail(user.userId, userEmail.collegeEmail, password);

  
    const token = await generateToken(user);

    res.cookie("token", token, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    });
  
    
    res.status(201).json({
        message:"User Created Successfully",
        user: {
            _id: user._id,
            userId: user.userId,
            rollNumber: user.rollNumber,
            role: user.role,
            isEmailVerified: true,
            isPhoneVerified: true,
            isFirstLogin: true,
        },
        temporaryPassword: password,
        status: "Success",
    });

    return;

    }catch(error){
        console.log(error);
        if (error instanceof AppError) {
        throw error;
        }

        throw new AppError(
            "Internal Server Error",
            500
        );
    }          
}


export async function changePassword(req: Request, res: Response): Promise<void> {
    try{
        const {newPassword, retypePassword } = req.body;

        if(!newPassword || !retypePassword) {
            throw new AppError("Password Not found", 404);
        }

        if(newPassword !== retypePassword) {    
            throw new AppError("Passwords do not match", 400);
        }

        if(!newPassword || !retypePassword) {
            throw new AppError("Password Not found", 404);
        }

        if(newPassword !== retypePassword) {    
            throw new AppError("Passwords do not match", 400);
        }
        const userId = req.user?._id;
        const user = await userModel.findById(userId)
                    .select("+password");
        if(!user){
            throw new AppError("user not found",404)
        }
        
        await changepassword(user, newPassword);
       
        res.status(200).json({
            message : "New password created successfully",
            status : "Success",
        });

        return ;

    }catch(error){
            if (error instanceof AppError) {
        throw error;
        }

        throw error;

    }

}



export async function registerUserLibrarianOrAdmin(req: Request, res: Response) : Promise<void> {
    try{

    const {employeId} = res.locals.validated.body;
        
    //Checks whether the provided roll number already exists in the database or not
    const isExistingUser = await userModel.findOne({employeId});

    if( isExistingUser ) {
         throw new AppError("User already exists", 422);
    }

    const otps = await verifyLibrarianOrAdminCredentials(employeId);

    res.status(200).json({
            message:"Otp send Successfully",
            status: "Success",
            emailOtp: String(otps.emailOtp),
            phoneOtp: String(otps.phoneOtp),
        });

    }catch(error){
        if (error instanceof AppError) {
        throw error;
        }

        throw new AppError(
            "Internal Server Error",
            500
        );
    }
}

export async function verifylibrarianOrAdminOtp(req: Request, res: Response): Promise<void> {
    try{
        const {employeId, role, emailOtp, phoneOtp} = req.body;
    
        //Fetch the generated OTPs from the database for the given roll number
        const otpRecord = await OtpModel.findOne({employeId});
    
    if (!otpRecord) {
        throw new AppError("OTP expired or not found", 404);
    }
    
    const generatedEmailOtp = otpRecord.emailOtp;
    const generatedPhoneOtp = otpRecord.phoneOtp;

    if (!generatedEmailOtp || !generatedPhoneOtp) {
        throw new AppError("OTP not found for the provided roll number", 404);
    }

    // Verify the provided OTPs against the generated ones
    const isEmailVerified = compareOtps(emailOtp, generatedEmailOtp);
    const isPhoneVerified = compareOtps(phoneOtp, generatedPhoneOtp);

    if(!isEmailVerified || !isPhoneVerified) {
        throw new AppError("Invalid OTP provided", 400);
    }

    //Otp is deleted after verification to prevent reuse and ensure security
    await OtpModel.deleteOne({ employeId });

    //TEMP_DISABLED: reason - problem with thsi response
    // res.status(200).json({
    //     status: "Success",
    //     message: "OTP verified successfully",
    //     isVerified: true,   
    // });

    //Create a random password for the user, which will be changed later on first login by the user
    let password = await generatePassword();
    //Create a new User in the database with the provided roll number, password, and role
    const user = await createNewUser( employeId, password, role);
    

    const userEmail= await StaffRegistry.findOne({employeId});
    
    if(!userEmail) {
        throw new AppError("Student Email not found", 404);
    }
    //TEMP_DISABLED: reason - mail sending not working
    // //Temprory password sending via mail
    // await sendPasswordEmail(user.userId, userEmail.email, password);


    // The admin who created this account stays signed in.
    // The new staff member signs in later with the temporary password.
    res.status(201).json({
        message:"User Created Successfully",
        user: {
            _id: user._id,
            userId: user.userId,
            employeId: user.employeId,
            role: user.role,
            isEmailVerified: true,
            isPhoneVerified: true,
            isFirstLogin: true,
        },
        temporaryPassword: password,
        status: "Success",
    });

    return;

    }catch(error){
        if (error instanceof AppError) {
        throw error;
        }

        throw error
    }          
}



