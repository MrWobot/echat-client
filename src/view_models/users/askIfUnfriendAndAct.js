import Dialogs from '../../dialogs/Dialogs';
export default function askIfUnfriendAndAct({userId, username}, api){
	return new Promise((resolve)=>{
		if(!userId) throw new Error('userId');
		Dialogs.show({
			options:[{text:'OK', callback:()=>{
					api.removeAssociate({otherUserId:userId})
					.then(()=>resolve(true))
					.catch((err)=>{
						console.error(err);
						return false;
					});
				}},
				{text:'Cancel', callback:()=>resolve(false)}
			], 
			message:username?`Are you sure you wish to unfriend ${username}?`:'Are you sure?'
		});
	});
}