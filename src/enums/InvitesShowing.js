const InvitesShowing = {
	Invite:'showing-invite',
	SentInvites:'showing-sent-invites',
	ReceivedInvites:'showing-received-invites'
};
InvitesShowing.getCssClass = (value)=>{
	return value;
};
export default InvitesShowing;