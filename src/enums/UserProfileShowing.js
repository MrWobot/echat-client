const UserProfileShowing={
	Info:'info',
	Pictures:'pictures',
	Videos:'videos'
};
UserProfileShowing.getClassName = function(value){
	return value+'-showing';
};
export default UserProfileShowing;
