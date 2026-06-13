const AdministratorsFailedReason={
	RoomDoesntExist:1,
	NotAdministrator:2,
	CannotEditAdministrators:3,
	ServerError:4,
	NoPrivilagesProvided:5,
	NoOtherAdmins:6
};
AdministratorsFailedReason.getMessage = function(value){
	switch(value){
		case AdministratorsFailedReason.RoomDoesntExist:
			return 'Room does not exist any more';
		case AdministratorsFailedReason.NotAdministrator:
			return 'You\'re not an administrator';
		case AdministratorsFailedReason.CannotEditAdministrators:
			return 'You do not have permission to edit administrators';
		case AdministratorsFailedReason.NoOtherAdmins:
			return 'No other administrators';
		case AdministratorsFailedReason.NoPrivilagesProvided:
		case AdministratorsFailedReason.ServerError:
		default:
			return 'Server error occured';
	}
};
export default AdministratorsFailedReason;
