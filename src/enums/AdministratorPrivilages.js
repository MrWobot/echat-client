const AdministratorPrivilages={
	ChangeRoomPicture:1,
	RenameRoom:2,
	ChangeRoomVisibility:4,
	ModifyRoomTags:8,
	EditAdministrators:16,
	BanUsers:32,
	TimeoutUsers:64,
	DeleteMessages:128,
	All:31
};
AdministratorPrivilages.getString = function(a){
	switch(a){
		case AdministratorPrivilages.ChangeRoomPicture:
			return 'Change Picture';
		case AdministratorPrivilages.RenameRoom:
			return 'Rename';
		case AdministratorPrivilages.ChangeRoomVisibility:
			return 'Change Visibility';
		case AdministratorPrivilages.ModifyRoomTags:
			return 'Modify Tags';
		case AdministratorPrivilages.EditAdministrators:
			return 'Edit Administrators';
		case AdministratorPrivilages.BanUsers:
			return 'Ban Users';
		case AdministratorPrivilages.TimeoutUsers:
			return 'Timeout Users';
		case AdministratorPrivilages.All:
			return 'All';
	}
};
AdministratorPrivilages.getValues=function(){
	if(!AdministratorPrivilages._values)
		AdministratorPrivilages._values = Object.values(AdministratorPrivilages).filter(value=>typeof(value)!=='function'
		&&value!==AdministratorPrivilages.All);
	return AdministratorPrivilages._values;
};
AdministratorPrivilages.getTextValueObjs = function(){
	if(!AdministratorPrivilages._textValueObjs)
		AdministratorPrivilages._textValueObjs = AdministratorPrivilages
			.getValues().map(v=>{return {value:v, text:AdministratorPrivilages.getString(v)};});
	return AdministratorPrivilages._textValueObjs;
};
export default AdministratorPrivilages;
