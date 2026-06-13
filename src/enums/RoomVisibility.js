import AssociateType from './AssociateType';
import isNullOrUndefined from '../core/isNullOrUndefined';
let textValueObjects;
const RoomVisibility={
	Public:1,
	InviteOnlyByAnyone:2,
	InviteOnlyByAdmins:3,
	Closed:4,
};
RoomVisibility.getString = function(value){
	switch(value){
		case RoomVisibility.Public:
			return 'Public';
		case RoomVisibility.InviteOnlyByAnyone:
			return 'Invite By Anyone';
		case RoomVisibility.InviteOnlyByAdmins:
			return 'Invite Only By Admins';
		case RoomVisibility.Closed:
			return 'Closed';
	}
};
RoomVisibility.getRequiredInviteString = function(value){
	switch(value){
		case RoomVisibility.Public:
			return 'no invite';
		case RoomVisibility.InviteOnlyByAnyone:
			return 'an invite by any member';
		case RoomVisibility.InviteOnlyByAdmins:
			return 'an invite by an admin';
		case RoomVisibility.Closed:
			return null;
	}
};
RoomVisibility.getValues=function(){
	return Object.values(RoomVisibility).filter(value=>typeof(value)!=='function');
};
RoomVisibility.getTextValueObjects=function(){
	if(!isNullOrUndefined(RoomVisibility._textValueObjects))
		return RoomVisibility._textValueObjects;
	RoomVisibility._textValueObjects = RoomVisibility.getValues().map(v=>{return {value:v, text:RoomVisibility.getString(v)};});
	return RoomVisibility._textValueObjects;
};
export default RoomVisibility;
