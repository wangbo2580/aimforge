export function compareCost(checks:number,months:number){
 if(!Number.isInteger(checks)||!Number.isInteger(months)||checks<1||checks>30||months<1||months>12)return null;
 const single=checks*months*299,monthly=months*499;
 const options=[single,monthly,3999];
 return {single,monthly,best:options.indexOf(Math.min(...options))};
}
