import { useParams } from 'react-router-dom';
import { UserInfomationForm } from '../features/auth/components/UserInfomationForm';
import { useInfomation } from '../features/auth/hooks/useInfomation';

export const UserInformationPage = () => {
  const { userId } = useParams();
  console.log(userId);
  const {
    handleUpdateInfomation,
    handleUpdatePassword,
    updatePassword,
    userInfomation,
    onChangeInfo,
    setOnChangeInfo,
    onChangePassword,
    setOnChangePassword
  } = useInfomation(userId);

  return (
    <main>
      <UserInfomationForm 
        userInfomation={userInfomation}
        changeInfo={onChangeInfo}
        setOnChangeInfo={setOnChangeInfo}
        onChangePass={onChangePassword}
        setOnChangePass={setOnChangePassword}
        handleUpdatePassword={handleUpdatePassword}
        handleUpdateInfomation={handleUpdateInfomation}
      />
    </main>
  );
};
